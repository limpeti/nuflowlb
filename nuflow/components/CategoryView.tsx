import { CategoryFilter } from "./CategoryFilter";
import { NewsList } from "./NewsList";
import type { CardData } from "./ArticleCard";
import type { Category, Tag } from "@/lib/types";

/** Szűrt nézet (kategória vagy tag): szűrősáv, nagy kategórianév, hírrács. */
export function CategoryView({ categories, category, tags, activeTag, cards }: { categories: Category[]; category: Category; tags: Tag[]; activeTag?: Tag | null; cards: CardData[] }) {
  return (
    <main className="container-nf pb-10 pt-5">
      <CategoryFilter categories={categories} activeCategory={category} tags={tags} activeTag={activeTag} className="mb-5" />
      <section className="relative mb-8 flex items-end justify-between gap-4 overflow-hidden border-b-[3px] border-text pb-6">
        <div>
          <h1 className="head as-typed m-0 text-[clamp(44px,4vw,88px)] leading-[.9]">{category.heading || category.name}</h1>
          {category.subtitle && <p className="m-0 mt-3 font-label text-sm text-muted md:text-base">{category.subtitle}</p>}
        </div>
        <span className="mb-1 flex-none -rotate-2 px-4 py-2 font-label text-[13px] font-bold text-ink" style={{ background: category.color, color: category.id === "limpbizkit" ? "#ededed" : undefined }}>
          {activeTag ? `#${activeTag.name.toUpperCase()}` : "MINDEN TAG"}
        </span>
      </section>
      <h2 className="sr-only">Friss hírek</h2>
      <NewsList items={cards} />
    </main>
  );
}
