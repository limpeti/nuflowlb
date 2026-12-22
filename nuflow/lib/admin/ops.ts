import "server-only";
import { randomBytes } from "node:crypto";
import { slugify, uniqueSlug } from "../slug";
import type { Article, Block, MediaItem, Tag } from "../types";
import {
  budapestIso, DEFAULT_AUTHOR, NEW_TAG_PREFIX, parseYouTubeId, UPLOAD_PREFIX, youTubeThumb,
  type ArticleDraft, type MediaPayload, type PendingTag, type SaveTagPayload,
} from "./shared";
import { toJson, UserError, type FileChange, type Snapshot } from "./store";

/** Feltöltött kép a kérésből (a kliens már kicsinyítette). */
export type Upload = { bytes: Uint8Array; ext: string };

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
export const MAX_UPLOAD = 4 * 1024 * 1024;

/** A FormData "file:<kulcs>" mezőiből kiveszi a képeket, típus- és méretellenőrzéssel. */
export async function readUploads(form: FormData): Promise<Map<string, Upload>> {
  const out = new Map<string, Upload>();
  for (const [name, value] of form.entries()) {
    if (!name.startsWith("file:") || typeof value === "string") continue;
    const ext = IMAGE_TYPES[value.type];
    if (!ext) throw new UserError(`Nem támogatott képformátum: ${value.type || "ismeretlen"} (JPG, PNG, WebP).`);
    if (value.size > MAX_UPLOAD) throw new UserError("A kép túl nagy (legfeljebb 4 MB).");
    out.set(name.slice(5), { bytes: new Uint8Array(await value.arrayBuffer()), ext });
  }
  return out;
}

const rand = () => randomBytes(3).toString("hex");
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const tagsPath = "content/tags.json";
const mediaPath = "content/media.json";

/** Új tag objektum egyedi azonosítóval és sluggal. */
function makeTag(name: string, categoryId: string | null, taken: Tag[], slug?: string): Tag {
  const base = slugify(slug || name);
  if (!base) throw new UserError("A tag neve nem lehet üres.");
  const id = uniqueSlug(base, taken.map((t) => t.id));
  const s = uniqueSlug(base, taken.map((t) => t.slug));
  return { id, name, slug: s, categoryId };
}

/* ======================= Képek takarítása ======================= */

/** Egy cikk által használt képek (borító, képblokkok, megosztási kép). */
function articleImages(a: Partial<Article>): string[] {
  const body = Array.isArray(a.body) ? a.body : [];
  return [a.coverImage, a.seo?.ogImage, ...body.map((b) => (b.type === "image" ? b.src : undefined))].filter((s): s is string => Boolean(s));
}
const mediaImages = (m: MediaItem) => [m.src, m.thumbnail].filter((s) => s.startsWith("/images/"));

/**
 * A már nem használt képek törlése (a felhasználó kérése: ne nőjön feleslegesen a repó).
 * Csak az admin képmappáiból töröl, és csak azt, amire a módosítás után egyetlen cikk vagy médiaelem sem hivatkozik.
 * A git-előzményekben a fájl megmarad, onnan visszahozható.
 */
function orphanDeletes(snap: Snapshot, candidates: string[], articles: Partial<Article>[], media: MediaItem[]): FileChange[] {
  const used = new Set([...articles.flatMap(articleImages), ...media.flatMap(mediaImages)]);
  const existing = new Set(snap.images);
  return [...new Set(candidates)].filter((src) => existing.has(src) && !used.has(src)).map((src) => ({ path: `public${src}`, delete: true as const }));
}

/* ======================= Cikkek ======================= */

function cleanBlocks(input: unknown, resolve: (src: string) => string): Block[] {
  if (!Array.isArray(input)) return [];
  const out: Block[] = [];
  for (const b of input as Record<string, unknown>[]) {
    switch (b?.type) {
      case "paragraph":
      case "heading": {
        const text = str(b.text, 20000);
        if (text) out.push({ type: b.type, text });
        break;
      }
      case "list": {
        const items = Array.isArray(b.items) ? b.items.map((x) => str(x, 2000)).filter(Boolean) : [];
        if (items.length) out.push({ type: "list", items, ...(b.ordered ? { ordered: true } : {}) });
        break;
      }
      case "quote": {
        const text = str(b.text, 2000);
        const cite = str(b.cite, 300);
        if (text) out.push({ type: "quote", text, ...(cite ? { cite } : {}) });
        break;
      }
      case "image": {
        const src = str(b.src, 500);
        const alt = str(b.alt, 300);
        const caption = str(b.caption, 500);
        if (!src) throw new UserError("Egy képblokkból hiányzik a kép.");
        if (!alt) throw new UserError("Minden képblokkhoz kell alt tag (mit ábrázol a kép).");
        out.push({ type: "image", src: resolve(src), alt, ...(caption ? { caption } : {}) });
        break;
      }
      case "youtube": {
        const id = parseYouTubeId(str(b.videoId, 200));
        if (!id) throw new UserError("Egy YouTube-blokkban érvénytelen a link vagy a videóazonosító.");
        const title = str(b.title, 300);
        out.push({ type: "youtube", videoId: id, ...(title ? { title } : {}) });
        break;
      }
    }
  }
  return out;
}

export function buildSaveArticle(
  snap: Snapshot,
  input: { id?: string; article: ArticleDraft; newTags: PendingTag[] },
  uploads: Map<string, Upload>,
) {
  const d = input.article;
  const existing = input.id ? snap.articles.find((x) => x.article.id === input.id) : undefined;
  if (input.id && !existing) throw new UserError("Ez a cikk időközben törölve lett.");

  const title = str(d.title, 300);
  const lead = str(d.lead, 1000);
  if (!title) throw new UserError("A cím kötelező.");
  if (!lead) throw new UserError("A lead kötelező.");
  const slug = slugify(str(d.slug, 200) || title);
  if (!slug) throw new UserError("A slug nem lehet üres.");
  const others = snap.articles.filter((x) => x !== existing);
  if (others.some((x) => x.article.slug === slug)) throw new UserError(`A „${slug}” slug már foglalt, adj meg másikat.`);
  if (!snap.categories.some((c) => c.id === d.categoryId)) throw new UserError("Válassz kategóriát.");

  const changes: FileChange[] = [];

  // Feltöltött képek: "upload:<kulcs>" → /images/cikkek/<slug>-<véletlen>.<ext>
  const resolve = (src: string) => {
    if (!src.startsWith(UPLOAD_PREFIX)) return src;
    const up = uploads.get(src.slice(UPLOAD_PREFIX.length));
    if (!up) throw new UserError("Egy kép feltöltése nem sikerült, próbáld újra.");
    const file = `${slug}-${rand()}.${up.ext}`;
    changes.push({ path: `public/images/cikkek/${file}`, content: up.bytes });
    return `/images/cikkek/${file}`;
  };

  const coverRaw = str(d.coverImage, 500);
  if (!coverRaw) throw new UserError("Tölts fel borítóképet.");
  const coverImage = resolve(coverRaw);
  const body = cleanBlocks(d.body, resolve);
  if (!body.length) throw new UserError("A cikk törzse üres – írj legalább egy bekezdést.");

  // Új tagek véglegesítése (ha ugyanilyen nevű már van, azt használjuk)
  let tags = snap.tags;
  const tempMap = new Map<string, string>();
  for (const p of input.newTags ?? []) {
    const name = str(p.name, 80);
    if (!name || !(d.tagIds ?? []).includes(p.tempId)) continue;
    const same = tags.find((t) => t.name.toLocaleLowerCase("hu") === name.toLocaleLowerCase("hu"));
    if (same) tempMap.set(p.tempId, same.id);
    else {
      const cat = p.categoryId && snap.categories.some((c) => c.id === p.categoryId) ? p.categoryId : null;
      const t = makeTag(name, cat, tags);
      tags = [...tags, t];
      tempMap.set(p.tempId, t.id);
    }
  }
  if (tags !== snap.tags) changes.push({ path: tagsPath, content: toJson(tags) });
  const tagIds = [...new Set((d.tagIds ?? []).map((id) => (id.startsWith(NEW_TAG_PREFIX) ? tempMap.get(id) : id)))].filter(
    (id): id is string => Boolean(id && tags.some((t) => t.id === id)),
  );

  const publishedAt = !Number.isNaN(new Date(d.publishedAt).getTime()) ? d.publishedAt : budapestIso();
  const metaTitle = str(d.seo?.metaTitle, 200);
  const metaDescription = str(d.seo?.metaDescription, 400);
  const coverCaption = str(d.coverCaption, 500);
  const id = existing?.article.id ?? uniqueSlug(slug, snap.articles.map((x) => x.article.id));

  // A meglévő, ismeretlen mezőket (pl. seo.ogImage) megtartjuk; az olvasási időt a build számolja a törzsből.
  const { readingTime: _rt, ...prev } = existing?.article ?? ({} as Partial<Article>);
  void _rt;
  const article: Article = {
    ...prev,
    id,
    slug,
    title,
    lead,
    coverImage,
    coverCaption: coverCaption || undefined, // üresen kimarad a JSON-ból
    categoryId: d.categoryId,
    tagIds,
    author: str(d.author, 120) || DEFAULT_AUTHOR,
    publishedAt,
    updatedAt: budapestIso(),
    featured: Boolean(d.featured),
    pinned: d.pinned ? true : undefined, // hamisan kimarad a JSON-ból
    body,
    seo: { ...prev.seo, metaTitle, metaDescription },
  };

  // Egyszerre csak egy rögzített fő cikk lehet: a többiről ugyanabban a commitban levesszük.
  if (article.pinned) {
    for (const x of others) {
      if (!x.article.pinned) continue;
      const { pinned: _p, ...rest } = x.article;
      void _p;
      changes.push({ path: x.path, content: toJson(rest) });
    }
  }

  const filePath = `content/articles/${slug}.json`;
  if (existing && existing.path !== filePath) changes.push({ path: existing.path, delete: true });
  changes.push({ path: filePath, content: toJson(article) });

  // Lecserélt / kivett képek törlése (pl. új borítókép után a régi)
  if (existing) changes.push(...orphanDeletes(snap, articleImages(existing.article), [...others.map((x) => x.article), article], snap.media));

  return {
    changes,
    message: `${existing ? "Cikk módosítása" : "Új cikk"}: ${title}`,
    result: { id, slug },
  };
}

export function buildDeleteArticle(snap: Snapshot, id: string) {
  const ex = snap.articles.find((x) => x.article.id === id);
  if (!ex) throw new UserError("A cikk már nem létezik.");
  // A cikk képei is törlődnek, kivéve amit más cikk vagy a Média is használ.
  const rest = snap.articles.filter((x) => x !== ex).map((x) => x.article);
  const changes: FileChange[] = [{ path: ex.path, delete: true }, ...orphanDeletes(snap, articleImages(ex.article), rest, snap.media)];
  return { changes, message: `Cikk törlése: ${ex.article.title}`, result: { id } };
}

/* ======================= Tagek ======================= */

export function buildSaveTag(snap: Snapshot, input: SaveTagPayload) {
  const name = str(input.name, 80);
  if (!name) throw new UserError("A tag neve kötelező.");
  const categoryId = input.categoryId && snap.categories.some((c) => c.id === input.categoryId) ? input.categoryId : null;
  const existing = input.id ? snap.tags.find((t) => t.id === input.id) : undefined;
  if (input.id && !existing) throw new UserError("Ez a tag időközben törölve lett.");
  const others = snap.tags.filter((t) => t !== existing);
  if (others.some((t) => t.name.toLocaleLowerCase("hu") === name.toLocaleLowerCase("hu"))) throw new UserError(`„${name}” nevű tag már van.`);

  let tag: Tag;
  if (existing) {
    const slug = slugify(str(input.slug, 80) || name);
    if (!slug) throw new UserError("A slug nem lehet üres.");
    if (others.some((t) => t.slug === slug)) throw new UserError(`A „${slug}” slug már foglalt.`);
    tag = { ...existing, name, slug, categoryId };
  } else {
    const slug = slugify(str(input.slug, 80) || name);
    if (others.some((t) => t.slug === slug)) throw new UserError(`A „${slug}” slug már foglalt.`);
    tag = makeTag(name, categoryId, snap.tags, slug);
  }
  const tags = existing ? snap.tags.map((t) => (t === existing ? tag : t)) : [...snap.tags, tag];
  const changes: FileChange[] = [{ path: tagsPath, content: toJson(tags) }];

  // Cikkekhez rendelés: csak a ténylegesen változó cikkfájlokat írjuk újra.
  if (Array.isArray(input.articleIds)) {
    const want = new Set(input.articleIds);
    for (const x of snap.articles) {
      const has = x.article.tagIds.includes(tag.id);
      if (has === want.has(x.article.id)) continue;
      const tagIds = has ? x.article.tagIds.filter((t) => t !== tag.id) : [...x.article.tagIds, tag.id];
      changes.push({ path: x.path, content: toJson({ ...x.article, tagIds }) });
    }
  }
  return { changes, message: `${existing ? "Tag módosítása" : "Új tag"}: ${name}`, result: { id: tag.id } };
}

export function buildDeleteTag(snap: Snapshot, id: string) {
  const tag = snap.tags.find((t) => t.id === id);
  if (!tag) throw new UserError("A tag már nem létezik.");
  const changes: FileChange[] = [{ path: tagsPath, content: toJson(snap.tags.filter((t) => t.id !== id)) }];
  for (const x of snap.articles) {
    if (x.article.tagIds.includes(id)) changes.push({ path: x.path, content: toJson({ ...x.article, tagIds: x.article.tagIds.filter((t) => t !== id) }) });
  }
  if (snap.media.some((m) => m.tags.includes(id))) {
    changes.push({ path: mediaPath, content: toJson(snap.media.map((m) => (m.tags.includes(id) ? { ...m, tags: m.tags.filter((t) => t !== id) } : m))) });
  }
  return { changes, message: `Tag törlése: ${tag.name}`, result: { id } };
}

/* ======================= Média ======================= */

export function buildMedia(snap: Snapshot, p: MediaPayload, upload?: Upload) {
  const validTags = (list: unknown) => (Array.isArray(list) ? [...new Set(list.filter((t): t is string => typeof t === "string" && snap.tags.some((x) => x.id === t)))] : []);
  const nextId = () => {
    const nums = snap.media.map((m) => Number(m.id.replace(/^m/, ""))).filter((n) => Number.isFinite(n));
    return `m${Math.max(0, ...nums) + 1}`;
  };
  const save = (media: MediaItem[], message: string, id: string) => ({ changes: [{ path: mediaPath, content: toJson(media) }] as FileChange[], message, result: { id } });

  switch (p.action) {
    case "image": {
      const title = str(p.title, 200);
      if (!title) throw new UserError("A cím kötelező.");
      if (!upload) throw new UserError("Válassz képet.");
      const width = Math.round(Number(p.width));
      const height = Math.round(Number(p.height));
      if (!(width > 0 && height > 0)) throw new UserError("Nem sikerült megállapítani a kép méretét.");
      const file = `${slugify(title).slice(0, 60) || "kep"}-${rand()}.${upload.ext}`;
      const src = `/images/media/${file}`;
      const item: MediaItem = { id: nextId(), type: "image", title, tags: validTags(p.tags), width, height, src, thumbnail: src, alt: str(p.alt, 300) || title };
      const r = save([item, ...snap.media], `Média: új kép – ${title}`, item.id);
      r.changes.unshift({ path: `public${src}`, content: upload.bytes });
      return r;
    }
    case "youtube": {
      const title = str(p.title, 200);
      const vid = parseYouTubeId(str(p.video, 300));
      if (!vid) throw new UserError("Érvénytelen YouTube-link.");
      if (!title) throw new UserError("A cím kötelező.");
      const item: MediaItem = { id: nextId(), type: "youtube", title, tags: validTags(p.tags), width: 1200, height: 675, src: vid, thumbnail: youTubeThumb(vid), alt: title };
      return save([item, ...snap.media], `Média: új videó – ${title}`, item.id);
    }
    case "update": {
      const item = snap.media.find((m) => m.id === p.id);
      if (!item) throw new UserError("Ez az elem már nem létezik.");
      const title = str(p.title, 200);
      if (!title) throw new UserError("A cím kötelező.");
      const next = { ...item, title, alt: str(p.alt, 300) || title, tags: validTags(p.tags) };
      return save(snap.media.map((m) => (m === item ? next : m)), `Média módosítása: ${title}`, item.id);
    }
    case "delete": {
      const item = snap.media.find((m) => m.id === p.id);
      if (!item) throw new UserError("Ez az elem már nem létezik.");
      // A képfájl is törlődik, ha cikk nem használja.
      const media = snap.media.filter((m) => m !== item);
      const r = save(media, `Média törlése: ${item.title}`, item.id);
      r.changes.push(...orphanDeletes(snap, mediaImages(item), snap.articles.map((x) => x.article), media));
      return r;
    }
    default:
      throw new UserError("Ismeretlen művelet.");
  }
}
