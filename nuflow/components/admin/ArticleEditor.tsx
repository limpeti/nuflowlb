"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isoToLocalInput, localInputToIso, NEW_TAG_PREFIX, parseYouTubeId, UPLOAD_PREFIX,
  type ArticleDraft, type PendingTag, type SaveArticlePayload,
} from "@/lib/admin/shared";
import { formatDate } from "@/lib/format";
import { estimateReadingTime } from "@/lib/reading";
import { slugify } from "@/lib/slug";
import type { Block, Category, Tag } from "@/lib/types";
import { ArticleBody } from "../ArticleBody";
import { Sticker } from "../Sticker";
import { BlockEditor, type BlockItem } from "./BlockEditor";
import { adminFetch, adminSrc, newKey, prepareImage, savedMessage, type PreparedImage } from "./client";
import { TagPicker } from "./TagPicker";
import { Field, FileButton, setFlash, StatusLine, useStatus } from "./ui";

const MAX_REQUEST = 4.2 * 1024 * 1024; // a Vercel kb. 4,5 MB-os kéréshatára alatt

export function ArticleEditor({
  id,
  initial,
  categories,
  tags,
  takenSlugs,
}: {
  id?: string;
  initial: ArticleDraft;
  categories: Category[];
  tags: Tag[];
  takenSlugs: string[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<ArticleDraft>(initial);
  const [items, setItems] = useState<BlockItem[]>(() => initial.body.map((block) => ({ key: newKey(), block })));
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [uploads, setUploads] = useState(() => new Map<string, PreparedImage>());
  const [pending, setPending] = useState<PendingTag[]>([]);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useStatus();
  const [dirty, setDirty] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof ArticleDraft>(k: K, v: ArticleDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setDirty(true);
  };
  const setTitle = (title: string) => {
    setDraft((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }));
    setDirty(true);
  };

  // Figyelmeztetés, ha mentés nélkül zárnád be az oldalt.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const allTags: Tag[] = useMemo(() => [...tags, ...pending.map((p) => ({ id: p.tempId, name: p.name, slug: slugify(p.name), categoryId: p.categoryId }))], [tags, pending]);
  const slug = slugify(draft.slug);
  const slugTaken = Boolean(slug) && takenSlugs.includes(slug);
  const slugChanged = Boolean(id) && slug !== initial.slug;

  const addImage = async (file: File, max = 1600): Promise<string | null> => {
    try {
      const img = await prepareImage(file, max);
      const key = newKey();
      setUploads((m) => new Map(m).set(key, img));
      setDirty(true);
      return key;
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof Error ? e.message : "A kép feldolgozása nem sikerült." });
      return null;
    }
  };

  const createTag = (name: string) => {
    const tempId = `${NEW_TAG_PREFIX}${newKey()}`;
    setPending((p) => [...p, { tempId, name, categoryId: draft.categoryId || null }]);
    set("tagIds", [...draft.tagIds, tempId]);
  };

  const body: Block[] = items.map((i) => i.block);

  const save = async () => {
    setStatus(null);
    if (!draft.title.trim()) return fail("A cím kötelező.");
    if (!slug) return fail("A slug nem lehet üres.");
    if (slugTaken) return fail(`A „${slug}” slug már foglalt.`);
    if (!draft.lead.trim()) return fail("A lead kötelező.");
    if (!draft.coverImage) return fail("Tölts fel borítóképet.");

    const cleanBody = body.map((b): Block => (b.type === "youtube" ? { ...b, videoId: parseYouTubeId(b.videoId) ?? b.videoId } : b));
    const used = [draft.coverImage, ...cleanBody.map((b) => (b.type === "image" ? b.src : ""))]
      .filter((s) => s.startsWith(UPLOAD_PREFIX))
      .map((s) => s.slice(UPLOAD_PREFIX.length));
    const form = new FormData();
    const payload: SaveArticlePayload = { id, article: { ...draft, slug, body: cleanBody }, newTags: pending };
    form.append("data", JSON.stringify(payload));
    let size = 0;
    for (const key of new Set(used)) {
      const up = uploads.get(key);
      if (!up) continue;
      size += up.blob.size;
      form.append(`file:${key}`, up.blob, `${key}.${up.blob.type === "image/webp" ? "webp" : up.blob.type === "image/png" ? "png" : "jpg"}`);
    }
    if (size > MAX_REQUEST) return fail("Egyszerre túl sok új kép (kb. 4 MB felett). Ments el párat, aztán add hozzá a többit.");

    setBusy(true);
    try {
      const r = await adminFetch("/admin/api/articles/", { method: "POST", form });
      setDirty(false);
      setFlash({ kind: "ok", text: savedMessage(r), link: r.commitUrl });
      if (!id) router.replace(`/admin/cikkek/${r.id}/`);
      router.refresh();
    } catch (e) {
      fail(e instanceof Error ? e.message : "A mentés nem sikerült.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!id || !window.confirm(`Biztosan törlöd ezt a cikket?\n\n„${initial.title}”\n\nA cikk képei is törlődnek, kivéve amit máshol is használsz.`)) return;
    setBusy(true);
    try {
      const r = await adminFetch("/admin/api/articles/", { method: "DELETE", json: { id } });
      setDirty(false);
      setFlash({ kind: "ok", text: savedMessage(r, "Cikk törölve"), link: r.commitUrl });
      router.replace("/admin/");
      router.refresh();
    } catch (e) {
      fail(e instanceof Error ? e.message : "A törlés nem sikerült.");
      setBusy(false);
    }
  };

  function fail(text: string) {
    setStatus({ kind: "error", text });
    statusRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  const category = categories.find((c) => c.id === draft.categoryId);
  const coverSrc = adminSrc(draft.coverImage, uploads);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Nézet">
        {(["edit", "preview"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`adm-btn ${tab === t ? "adm-btn--primary" : ""}`}>
            {t === "edit" ? "Szerkesztés" : "Előnézet"}
          </button>
        ))}
        {id && (
          <a href={`/hirek/${initial.slug}/`} target="_blank" rel="noreferrer" className="adm-btn adm-btn--ghost ml-auto">Élő cikk ↗</a>
        )}
      </div>

      <div ref={statusRef}><StatusLine status={status} /></div>

      {tab === "preview" ? (
        <Preview draft={draft} body={body} category={category} tags={draft.tagIds.map((t) => allTags.find((x) => x.id === t)).filter((t): t is Tag => Boolean(t))} coverSrc={coverSrc} uploads={uploads} />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Fő oszlop */}
          <div className="flex min-w-0 flex-col gap-5">
            <Field label="Cím">{(fid) => <textarea id={fid} rows={2} className="adm-input adm-input--title [field-sizing:content]" value={draft.title} onChange={(e) => setTitle(e.target.value)} />}</Field>
            <Field
              label="Slug (az URL vége)"
              hint={
                slugTaken ? <span className="font-bold text-[var(--danger)]">Ez a slug már foglalt.</span>
                : slugChanged ? <span className="font-bold text-[var(--danger)]">Figyelem: a régi link (/hirek/{initial.slug}) nem fog működni.</span>
                : <>nuflow.hu/hirek/<b>{slug || "…"}</b></>
              }
            >
              {(fid) => (
                <div className="flex gap-2">
                  <input id={fid} className="adm-input font-label text-[14px]" value={draft.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} onBlur={() => set("slug", slugify(draft.slug))} />
                  <button type="button" className="adm-btn adm-btn--sm self-stretch" onClick={() => { setSlugTouched(false); set("slug", slugify(draft.title)); }}>Címből</button>
                </div>
              )}
            </Field>
            <Field label="Lead" hint={`${draft.lead.length} karakter · a kártyán legfeljebb 3 sor látszik`}>
              {(fid) => <textarea id={fid} className="adm-input min-h-[96px] text-[18px] [field-sizing:content]" value={draft.lead} onChange={(e) => set("lead", e.target.value)} />}
            </Field>

            <div className="mt-2 flex flex-col gap-1">
              <h2 className="head m-0 border-b-[3px] border-text pb-1.5 text-[28px]">Szövegtörzs</h2>
              <BlockEditor items={items} onChange={(next) => { setItems(next); setDirty(true); }} uploads={uploads} onImage={(f) => addImage(f, 1600)} newKey={newKey} />
            </div>
          </div>

          {/* Oldalsáv */}
          <aside className="flex flex-col gap-5" aria-label="Cikk beállításai">
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="adm-label mb-1.5">Kategória</legend>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <label key={c.id} className="cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent)]">
                    <input type="radio" name="category" className="sr-only" checked={draft.categoryId === c.id} onChange={() => set("categoryId", c.id)} />
                    <span className={draft.categoryId === c.id ? "" : "opacity-45 grayscale"}><Sticker category={c} /></span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <span className="adm-label">Tagek</span>
              <TagPicker tags={allTags} selected={draft.tagIds} categories={categories} preferCategory={draft.categoryId} onChange={(ids) => set("tagIds", ids)} onCreate={createTag} />
              {pending.some((p) => draft.tagIds.includes(p.tempId)) && <p className="m-0 text-[13px] text-muted">Az új tagek a cikkel együtt mentődnek.</p>}
            </div>

            <div className="flex flex-col gap-2">
              <span className="adm-label">Borítókép (16:9)</span>
              {coverSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverSrc} alt="" className="adm-thumb aspect-video w-full" />
              ) : (
                <div className="grid aspect-video w-full place-items-center border-2 border-dashed border-line font-label text-[12px] text-muted">NINCS BORÍTÓKÉP</div>
              )}
              <FileButton label={draft.coverImage ? "Borítókép cseréje" : "Borítókép feltöltése"} onFile={async (f) => { const key = await addImage(f, 1920); if (key) set("coverImage", UPLOAD_PREFIX + key); }} />
            </div>
            <Field label="Képaláírás / fotós">{(fid) => <input id={fid} className="adm-input" value={draft.coverCaption} onChange={(e) => set("coverCaption", e.target.value)} placeholder="Fotó: …" />}</Field>

            <Field label="Megjelenés ideje" hint="A cikkek ez alapján sorrendeződnek.">
              {(fid) => <input id={fid} type="datetime-local" className="adm-input" value={isoToLocalInput(draft.publishedAt)} onChange={(e) => set("publishedAt", localInputToIso(e.target.value))} />}
            </Field>
            <Field label="Szerző">{(fid) => <input id={fid} className="adm-input" value={draft.author} onChange={(e) => set("author", e.target.value)} />}</Field>
            <label className="flex min-h-11 items-center gap-2.5 text-[15px]">
              <input type="checkbox" className="adm-check" checked={draft.featured} onChange={(e) => set("featured", e.target.checked)} />
              Kiemelt cikk (a főoldali hero-ba kerül)
            </label>
            <label className="flex min-h-11 items-start gap-2.5 text-[15px]">
              <input type="checkbox" className="adm-check mt-0.5" checked={draft.pinned} onChange={(e) => set("pinned", e.target.checked)} />
              <span>
                Rögzítés a hero fő helyére
                <span className="block text-[13px] text-muted">Egyszerre csak egy cikk lehet itt: mentéskor a korábban rögzített cikkről lekerül a jelölés.</span>
              </span>
            </label>

            <details className="adm-panel">
              <summary className="adm-label cursor-pointer">Keresőbeállítások (opcionális)</summary>
              <div className="mt-4 flex flex-col gap-4">
                <Field label="Meta cím" hint="Üresen a cikk címe.">{(fid) => <input id={fid} className="adm-input" value={draft.seo.metaTitle} onChange={(e) => set("seo", { ...draft.seo, metaTitle: e.target.value })} />}</Field>
                <Field label="Meta leírás" hint={`${draft.seo.metaDescription.length} / ~160 karakter · üresen a lead`}>
                  {(fid) => <textarea id={fid} className="adm-input min-h-[80px]" value={draft.seo.metaDescription} onChange={(e) => set("seo", { ...draft.seo, metaDescription: e.target.value })} />}
                </Field>
              </div>
            </details>
          </aside>
        </div>
      )}

      {/* Műveletek: mindig kéznél, a képernyő alján */}
      <div className="sticky bottom-0 z-20 -mx-6 flex flex-wrap items-center gap-3 border-t-[3px] border-text bg-[var(--bg)] px-6 py-3">
        <button type="button" onClick={save} disabled={busy} className="adm-btn adm-btn--primary min-w-[140px]">{busy ? "Mentés…" : id ? "Mentés" : "Közzététel"}</button>
        <button type="button" onClick={() => setTab(tab === "edit" ? "preview" : "edit")} className="adm-btn">{tab === "edit" ? "Előnézet" : "Vissza a szerkesztéshez"}</button>
        {dirty && !busy && <span className="font-label text-[12px] text-muted">● NEM MENTETT VÁLTOZÁSOK</span>}
        {id && <button type="button" onClick={remove} disabled={busy} className="adm-btn adm-btn--danger ml-auto">Cikk törlése</button>}
      </div>
    </div>
  );
}

/** Előnézet a portál cikkoldalának elrendezésében, a valódi ArticleBody komponenssel. */
function Preview({
  draft, body, category, tags, coverSrc, uploads,
}: {
  draft: ArticleDraft; body: Block[]; category?: Category; tags: Tag[]; coverSrc: string; uploads: Map<string, PreparedImage>;
}) {
  const blocks = body
    .map((b): Block | null => {
      if (b.type === "image") return b.src ? { ...b, src: adminSrc(b.src, uploads) } : null;
      if (b.type === "youtube") return { ...b, videoId: parseYouTubeId(b.videoId) ?? "" };
      if (b.type === "list") return { ...b, items: b.items.filter((x) => x.trim()) };
      if ("text" in b && !b.text.trim()) return null;
      return b;
    })
    .filter((b): b is Block => Boolean(b));
  return (
    <article className="mx-auto w-full max-w-[1000px] border-[3px] border-dashed border-line p-6 md:p-10" aria-label="Cikk előnézete">
      <header className="mb-9 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {category && <Sticker category={category} tilt />}
          {tags.map((t) => <span key={t.id} className="tag-chip">#{t.name}</span>)}
        </div>
        <h1 className="head as-typed m-0 text-[clamp(36px,4.6vw,64px)] leading-[.96]">{draft.title || "[Cím]"}</h1>
        <p className="m-0 text-[22px] leading-normal text-muted">{draft.lead || "[Lead]"}</p>
        <div className="flex flex-wrap items-center gap-[18px] border-t border-line pt-3.5 font-label text-[13px] text-muted">
          <span>{formatDate(draft.publishedAt)}</span>
          <span>{estimateReadingTime(blocks)} PERC OLVASÁS</span>
        </div>
      </header>
      <figure className="mb-8 mt-0">
        {coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverSrc} alt="" className="adm-thumb aspect-video w-full" />
        ) : (
          <div className="grid aspect-video place-items-center bg-surface font-label text-xs text-muted">BORÍTÓKÉP</div>
        )}
        {draft.coverCaption && <figcaption className="mt-2.5 font-label text-[13px] text-muted">▲ {draft.coverCaption}</figcaption>}
      </figure>
      <div className="max-w-[720px]">
        {blocks.length ? <ArticleBody blocks={blocks} /> : <p className="text-muted">[A szövegtörzs üres]</p>}
      </div>
    </article>
  );
}
