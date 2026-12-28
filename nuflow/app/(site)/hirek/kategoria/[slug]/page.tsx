import { notFound } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";
import { toCards } from "@/lib/cards";
import { getArticles, getCategories, getCategoryBySlug, getTagsByCategory } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  const c = await getCategoryBySlug((await params).slug);
  if (!c) return {};
  return pageMetadata({ title: `${c.heading || c.name} hírek`, description: c.seoDescription || `${c.name} hírek, cikkek és érdekességek magyarul a NuFlow-n.`, path: `/hirek/kategoria/${c.slug}` });
}

export default async function CategoryPage({ params }: Props) {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) notFound();
  const [categories, tags, articles] = await Promise.all([getCategories(), getTagsByCategory(category.id), getArticles({ categoryId: category.id })]);
  return <CategoryView categories={categories} category={category} tags={tags} cards={await toCards(articles)} />;
}
