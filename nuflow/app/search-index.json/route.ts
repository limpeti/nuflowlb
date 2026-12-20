import { getArticles, getCategories, getTags } from "@/lib/content";
import { normalize, type SearchDoc } from "@/lib/search";
import { richToPlain } from "@/lib/richtext";

export const dynamic = "force-static";

/** A keresőindex: build közben egyszer készül el, a /kereses oldal tölti be. */
export async function GET() {
  const [articles, cats, tags] = await Promise.all([getArticles(), getCategories(), getTags()]);
  const docs: SearchDoc[] = articles.flatMap((a) => {
    const category = cats.find((c) => c.id === a.categoryId);
    if (!category) return [];
    const t = a.tagIds.map((id) => tags.find((x) => x.id === id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
    const body = a.body.map((b) => ("text" in b ? richToPlain(b.text) : "items" in b ? b.items.join(" ") : "caption" in b ? b.caption ?? "" : "")).join(" ");
    return [{
      slug: a.slug, title: a.title, lead: a.lead, coverImage: a.coverImage, publishedAt: a.publishedAt, readingTime: a.readingTime,
      category, tags: t.map((x) => ({ id: x.id, name: x.name })),
      hayTitle: normalize(a.title),
      hay: normalize([a.title, a.lead, category.name, ...t.map((x) => x.name), body].join(" ")),
    }];
  });
  return Response.json(docs);
}
