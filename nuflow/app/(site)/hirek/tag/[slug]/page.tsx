import { notFound } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";
import { toCards } from "@/lib/cards";
import { getArticles, getCategories, getCategoryById, getTagBySlug, getTags, getTagsByCategory } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getTags()).filter((t) => t.categoryId).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const t = await getTagBySlug((await params).slug);
  if (!t) return {};
  const meta = pageMetadata({ title: `#${t.name}`, description: `${t.name} – hírek és cikkek a NuFlow-n.`, path: `/hirek/tag/${t.slug}` });
  // Cikk nélküli tag-oldal: ne indexelje a Google, amíg nincs rajta tartalom (a linkeket azért kövesse).
  const empty = (await getArticles({ tagId: t.id })).length === 0;
  return empty ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function TagPage({ params }: Props) {
  const tag = await getTagBySlug((await params).slug);
  if (!tag || !tag.categoryId) notFound();
  const category = await getCategoryById(tag.categoryId);
  if (!category) notFound();
  const [categories, tags, articles] = await Promise.all([getCategories(), getTagsByCategory(category.id, { keep: tag.id }), getArticles({ tagId: tag.id })]);
  return <CategoryView categories={categories} category={category} tags={tags} activeTag={tag} cards={await toCards(articles)} />;
}
