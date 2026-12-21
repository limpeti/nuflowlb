import { CategoryFilter } from "@/components/CategoryFilter";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { MoreDivider } from "@/components/MoreDivider";
import { NewsList } from "@/components/NewsList";
import { toCards } from "@/lib/cards";
import { getArticles, getCategories, getHeroArticles } from "@/lib/content";
import { organizationLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// title.absolute: a gyökér layout "%s | NuFlow" sablonja itt nem kell, mert a cím már tartalmazza a márkanevet.
export const metadata = { ...pageMetadata({ title: site.title, description: site.description, path: "/" }), title: { absolute: site.title } };

export default async function HomePage() {
  const [categories, heroArticles, all] = await Promise.all([getCategories(), getHeroArticles(4), getArticles()]);
  const heroIds = new Set(heroArticles.map((a) => a.id));
  const [heroCards, restCards] = await Promise.all([toCards(heroArticles), toCards(all.filter((a) => !heroIds.has(a.id)))]);
  return (
    <main className="container-nf pb-10 pt-5">
      <JsonLd data={organizationLd()} />
      <CategoryFilter categories={categories} />
      {heroCards.length > 0 && <Hero main={heroCards[0]} side={heroCards.slice(1)} />}
      <section aria-label="Friss hírek">
        <MoreDivider />
        <NewsList items={restCards} />
      </section>
    </main>
  );
}
