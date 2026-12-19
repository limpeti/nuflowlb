import "server-only";
import type { CardData } from "@/components/ArticleCard";
import { getCategories, getTags } from "./content";
import type { Article } from "./types";

/** Cikk → kártyaadat (kategória és tagek feloldva), hogy a kliens komponensek kis adatot kapjanak. */
export async function toCards(articles: Article[]): Promise<CardData[]> {
  const [cats, tags] = await Promise.all([getCategories(), getTags()]);
  return articles.flatMap((a) => {
    const category = cats.find((c) => c.id === a.categoryId);
    if (!category) return [];
    return [{
      slug: a.slug, title: a.title, lead: a.lead, coverImage: a.coverImage, publishedAt: a.publishedAt, readingTime: a.readingTime,
      category,
      tags: a.tagIds.map((id) => tags.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => Boolean(t)).map((t) => ({ id: t.id, name: t.name })),
    }];
  });
}
