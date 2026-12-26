// Adatelérési réteg. A komponensek CSAK ezeken a függvényeken keresztül érik el a tartalmat,
// így a JSON-forrás később Supabase-re cserélhető a komponensek módosítása nélkül.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { estimateReadingTime } from "./reading";
import type { Article, Category, MediaItem, Tag } from "./types";

const ROOT = path.join(process.cwd(), "content");
const readJson = <T,>(file: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8")) as T;

let cache: { articles: Article[]; categories: Category[]; tags: Tag[]; media: MediaItem[] } | null = null;

function load() {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const categories = readJson<Category[]>("categories.json").sort((a, b) => a.order - b.order);
  const tags = readJson<Tag[]>("tags.json");
  const articles = fs
    .readdirSync(path.join(ROOT, "articles"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson<Article>(path.join("articles", f)))
    .map((a) => ({ ...a, readingTime: a.readingTime ?? estimateReadingTime(a.body) }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const media = readJson<MediaItem[]>("media.json");
  cache = { articles, categories, tags, media };
  return cache;
}

export { estimateReadingTime };

export async function getCategories(): Promise<Category[]> {
  return load().categories;
}
export async function getCategoryBySlug(slug: string) {
  return load().categories.find((c) => c.slug === slug) ?? null;
}
export async function getCategoryById(id: string) {
  return load().categories.find((c) => c.id === id) ?? null;
}

export async function getTags(): Promise<Tag[]> {
  return load().tags;
}
export async function getTagBySlug(slug: string) {
  return load().tags.find((t) => t.slug === slug) ?? null;
}
/**
 * Egy kategória tagjei a szűrősorhoz. Alapból csak azok, amelyekhez van legalább egy cikk (a felhasználó kérése:
 * ne vigyen gomb üres oldalra); a `keep` tag (az éppen megnyitott tag-oldal) akkor is benne marad, ha üres.
 */
export async function getTagsByCategory(categoryId: string, opts: { keep?: string } = {}) {
  const { tags, articles } = load();
  return tags.filter((t) => t.categoryId === categoryId && (t.id === opts.keep || articles.some((a) => a.tagIds.includes(t.id))));
}

export async function getArticles(opts: { categoryId?: string; tagId?: string; limit?: number } = {}) {
  let list = load().articles;
  if (opts.categoryId) list = list.filter((a) => a.categoryId === opts.categoryId);
  if (opts.tagId) list = list.filter((a) => a.tagIds.includes(opts.tagId!));
  return opts.limit ? list.slice(0, opts.limit) : list;
}
export async function getArticleBySlug(slug: string) {
  return load().articles.find((a) => a.slug === slug) ?? null;
}

/** Kiemelt cikkek a hero-ba: elöl a rögzített fő cikk (ha van), utána a featured jelölésűek, ha kevés, a legfrissebbekkel töltjük fel. */
export async function getHeroArticles(count = 4) {
  const all = load().articles;
  const pinned = all.find((a) => a.pinned);
  const rest = all.filter((a) => a !== pinned);
  const featured = rest.filter((a) => a.featured);
  const others = rest.filter((a) => !a.featured);
  return [...(pinned ? [pinned] : []), ...featured, ...others].slice(0, count);
}

/** Kapcsolódó cikkek: közös tagek száma szerint, utána azonos kategória. */
export async function getRelatedArticles(article: Article, limit = 3) {
  return load()
    .articles.filter((a) => a.id !== article.id)
    .map((a) => ({
      a,
      score: a.tagIds.filter((t) => article.tagIds.includes(t)).length * 2 + (a.categoryId === article.categoryId ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score || y.a.publishedAt.localeCompare(x.a.publishedAt))
    .slice(0, limit)
    .map((x) => x.a);
}

export async function getMedia(): Promise<MediaItem[]> {
  return load().media;
}
