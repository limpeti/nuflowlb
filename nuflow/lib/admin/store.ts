import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { Article, Category, MediaItem, Tag } from "../types";
import { adminConfig } from "./config";

/**
 * Tárolóréteg az adminhoz. Két megvalósítás:
 *  - GitHub: a tartalmat a repó aktuális állapotából olvassa, a mentés EGY commit (JSON + képek együtt) → a Vercel újraépít.
 *  - Helyi: `npm run dev` alatt, GITHUB_TOKEN nélkül közvetlenül a projekt fájljait írja.
 * Az útvonalak a Next-projekt gyökeréhez képest értendők: "content/tags.json", "public/images/cikkek/x.jpg".
 */

export type FileChange = { path: string; content: string | Uint8Array } | { path: string; delete: true };

export type Snapshot = {
  ref: string;
  categories: Category[];
  tags: Tag[];
  media: MediaItem[];
  articles: { path: string; article: Article }[];
  /** Az admin által kezelt képmappák (/images/cikkek, /images/media) fájljai, "/images/..." alakban. */
  images: string[];
};

/** Az admin által kezelt képmappák (a public/ alatt). Csak ezekből töröl képet. */
export const IMAGE_DIRS = ["images/cikkek", "images/media"] as const;

export class ConflictError extends Error {}
/** A felhasználónak szóló hiba (rossz adat); a válasz 400-as lesz, az üzenet megjelenik az adminban. */
export class UserError extends Error {}

interface Store {
  mode: "github" | "local";
  snapshot(): Promise<Snapshot>;
  commit(changes: FileChange[], message: string, parent: string): Promise<{ commitUrl?: string }>;
  raw(relPath: string): Promise<Uint8Array | null>;
}

const ARTICLES_DIR = "content/articles";
const parse = <T,>(text: string, file: string): T => {
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Hibás JSON: ${file}`);
  }
};
export const toJson = (data: unknown) => JSON.stringify(data, null, 2) + "\n";

function sortArticles(list: Snapshot["articles"]) {
  return list.sort((a, b) => b.article.publishedAt.localeCompare(a.article.publishedAt));
}

/* ---------------- Helyi fájlrendszer ---------------- */

const localStore: Store = {
  mode: "local",
  async snapshot() {
    const root = process.cwd();
    const read = async <T,>(rel: string) => parse<T>(await fs.readFile(path.join(/*turbopackIgnore: true*/ root, rel), "utf8"), rel);
    const files = (await fs.readdir(path.join(/*turbopackIgnore: true*/ root, ARTICLES_DIR))).filter((f) => f.endsWith(".json"));
    const articles = await Promise.all(files.map(async (f) => ({ path: `${ARTICLES_DIR}/${f}`, article: await read<Article>(`${ARTICLES_DIR}/${f}`) })));
    return {
      ref: "local",
      categories: (await read<Category[]>("content/categories.json")).sort((a, b) => a.order - b.order),
      tags: await read<Tag[]>("content/tags.json"),
      media: await read<MediaItem[]>("content/media.json"),
      articles: sortArticles(articles),
      images: (
        await Promise.all(
          IMAGE_DIRS.map(async (d) =>
            (await fs.readdir(path.join(/*turbopackIgnore: true*/ root, "public", d)).catch(() => [] as string[])).map((f) => `/${d}/${f}`),
          ),
        )
      ).flat(),
    };
  },
  async commit(changes) {
    const root = process.cwd();
    for (const c of changes) {
      const abs = path.join(/*turbopackIgnore: true*/ root, c.path);
      if ("delete" in c) await fs.rm(abs, { force: true });
      else {
        await fs.mkdir(path.dirname(abs), { recursive: true });
        await fs.writeFile(abs, c.content);
      }
    }
    return {};
  },
  async raw(rel) {
    try {
      return new Uint8Array(await fs.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), rel)));
    } catch {
      return null;
    }
  },
};

/* ---------------- GitHub ---------------- */

type GH = NonNullable<ReturnType<typeof adminConfig>["github"]>;

function githubStore(gh: GH): Store {
  const base = `https://api.github.com/repos/${gh.owner}/${gh.name}`;
  const full = (rel: string) => (gh.dir ? `${gh.dir}/${rel}` : rel);
  const headers = {
    Authorization: `Bearer ${gh.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "nuflow-admin",
  };

  async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(url.startsWith("http") ? url : base + url, { ...init, headers: { ...headers, ...init.headers }, cache: "no-store" });
    if (!res.ok) {
      const body = await res.text();
      if (res.status === 422 && /fast forward/i.test(body)) throw new ConflictError("Közben más módosítás került a repóba.");
      if (res.status === 401) throw new Error("A GitHub nem fogadta el a tokent (GITHUB_TOKEN). Lehet, hogy lejárt.");
      if (res.status === 403 || res.status === 404) throw new Error(`A GitHub elutasította a kérést (${res.status}). Ellenőrizd a GITHUB_REPO értékét és a token Contents: Read and write jogát.`);
      throw new Error(`GitHub-hiba (${res.status}): ${body.slice(0, 200)}`);
    }
    return (await res.json()) as T;
  }

  type BlobNode = { oid: string; text: string | null; isTruncated: boolean } | null;

  async function blobText(node: BlobNode, file: string): Promise<string> {
    if (!node) throw new Error(`Nem található a repóban: ${full(file)}`);
    if (node.text != null && !node.isTruncated) return node.text;
    const b = await api<{ content: string }>(`/git/blobs/${node.oid}`);
    return Buffer.from(b.content, "base64").toString("utf8");
  }

  return {
    mode: "github",
    async snapshot() {
      const ref = await api<{ object: { sha: string } }>(`/git/ref/heads/${encodeURIComponent(gh.branch)}`);
      const sha = ref.object.sha;
      const expr = (rel: string) => `${sha}:${full(rel)}`;
      const query = `query($owner:String!,$name:String!,$cat:String!,$tags:String!,$media:String!,$dir:String!,$imgA:String!,$imgM:String!){
        repository(owner:$owner,name:$name){
          cat: object(expression:$cat){ ...B }
          tags: object(expression:$tags){ ...B }
          media: object(expression:$media){ ...B }
          dir: object(expression:$dir){ ... on Tree { entries { name type object { ...B } } } }
          imgA: object(expression:$imgA){ ... on Tree { entries { name type } } }
          imgM: object(expression:$imgM){ ... on Tree { entries { name type } } }
        }
      }
      fragment B on GitObject { ... on Blob { oid text isTruncated } }`;
      const gq = await api<{
        data?: {
          repository: {
            cat: BlobNode; tags: BlobNode; media: BlobNode;
            dir: { entries: { name: string; type: string; object: BlobNode }[] } | null;
            imgA: { entries: { name: string; type: string }[] } | null;
            imgM: { entries: { name: string; type: string }[] } | null;
          };
        };
        errors?: { message: string }[];
      }>("https://api.github.com/graphql", {
        method: "POST",
        body: JSON.stringify({
          query,
          variables: {
            owner: gh.owner, name: gh.name,
            cat: expr("content/categories.json"), tags: expr("content/tags.json"), media: expr("content/media.json"), dir: expr(ARTICLES_DIR),
            imgA: expr(`public/${IMAGE_DIRS[0]}`), imgM: expr(`public/${IMAGE_DIRS[1]}`),
          },
        }),
      });
      if (gq.errors?.length || !gq.data) throw new Error(`GitHub-hiba: ${gq.errors?.[0]?.message ?? "üres válasz"}`);
      const r = gq.data.repository;
      const entries = (r.dir?.entries ?? []).filter((e) => e.type === "blob" && e.name.endsWith(".json"));
      const articles = await Promise.all(
        entries.map(async (e) => {
          const rel = `${ARTICLES_DIR}/${e.name}`;
          return { path: rel, article: parse<Article>(await blobText(e.object, rel), rel) };
        }),
      );
      return {
        ref: sha,
        categories: parse<Category[]>(await blobText(r.cat, "content/categories.json"), "categories.json").sort((a, b) => a.order - b.order),
        tags: parse<Tag[]>(await blobText(r.tags, "content/tags.json"), "tags.json"),
        media: parse<MediaItem[]>(await blobText(r.media, "content/media.json"), "media.json"),
        articles: sortArticles(articles),
        images: ([[IMAGE_DIRS[0], r.imgA], [IMAGE_DIRS[1], r.imgM]] as const).flatMap(([d, t]) =>
          (t?.entries ?? []).filter((e) => e.type === "blob").map((e) => `/${d}/${e.name}`),
        ),
      };
    },

    async commit(changes, message, parent) {
      const parentCommit = await api<{ tree: { sha: string } }>(`/git/commits/${parent}`);
      const tree = await Promise.all(
        changes.map(async (c) => {
          if ("delete" in c) return { path: full(c.path), mode: "100644", type: "blob", sha: null };
          if (typeof c.content === "string") return { path: full(c.path), mode: "100644", type: "blob", content: c.content };
          const blob = await api<{ sha: string }>("/git/blobs", {
            method: "POST",
            body: JSON.stringify({ content: Buffer.from(c.content).toString("base64"), encoding: "base64" }),
          });
          return { path: full(c.path), mode: "100644", type: "blob", sha: blob.sha };
        }),
      );
      const newTree = await api<{ sha: string }>("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree }) });
      const commit = await api<{ sha: string; html_url: string }>("/git/commits", {
        method: "POST",
        body: JSON.stringify({ message, tree: newTree.sha, parents: [parent] }),
      });
      await api(`/git/refs/heads/${encodeURIComponent(gh.branch)}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
      return { commitUrl: commit.html_url };
    },

    async raw(rel) {
      const p = full(rel).split("/").map(encodeURIComponent).join("/");
      const res = await fetch(`${base}/contents/${p}?ref=${encodeURIComponent(gh.branch)}`, {
        headers: { ...headers, Accept: "application/vnd.github.raw+json" },
        cache: "no-store",
      });
      if (!res.ok) return null;
      return new Uint8Array(await res.arrayBuffer());
    },
  };
}

export function getStore(): Store {
  const c = adminConfig();
  if (c.github) return githubStore(c.github);
  if (c.localAllowed) return localStore;
  throw new Error("A GitHub-kapcsolat nincs beállítva (GITHUB_TOKEN, GITHUB_REPO).");
}

/**
 * Módosítás: friss állapot beolvasása → a változások kiszámítása → egy commit.
 * Ha közben más is írt a repóba (nem fast-forward), újraolvas és újrapróbálja (legfeljebb háromszor).
 */
export async function mutate<T>(build: (s: Snapshot) => { changes: FileChange[]; message: string; result: T }) {
  const store = getStore();
  for (let attempt = 0; ; attempt++) {
    const snap = await store.snapshot();
    const { changes, message, result } = build(snap);
    if (!changes.length) return { mode: store.mode, result };
    try {
      const { commitUrl } = await store.commit(changes, message, snap.ref);
      return { mode: store.mode, commitUrl, result };
    } catch (e) {
      if (e instanceof ConflictError && attempt < 2) continue;
      throw e;
    }
  }
}

/** Egységes hibaválasz az API-végpontoknak. */
export function errorResponse(e: unknown) {
  if (e instanceof UserError) return Response.json({ error: e.message }, { status: 400 });
  console.error("[admin]", e);
  return Response.json({ error: e instanceof Error ? e.message : "Ismeretlen hiba." }, { status: 500 });
}
