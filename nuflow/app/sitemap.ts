export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { getArticles, getCategories, getTags } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, tags] = await Promise.all([getArticles(), getCategories(), getTags()]);
  const latest = articles[0]?.updatedAt || articles[0]?.publishedAt;
  return [
    { url: absoluteUrl("/"), lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/media"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/rolunk"), changeFrequency: "yearly", priority: 0.3 },
    ...categories.map((c) => ({ url: absoluteUrl(`/hirek/kategoria/${c.slug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    // Csak azok a tag-oldalak, amelyeken van cikk (az üres oldalt a Google gyenge minőségűnek ítéli).
    ...tags.filter((t) => t.categoryId && articles.some((a) => a.tagIds.includes(t.id))).map((t) => ({ url: absoluteUrl(`/hirek/tag/${t.slug}`), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...articles.map((a) => ({ url: absoluteUrl(`/hirek/${a.slug}`), lastModified: a.updatedAt || a.publishedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
