import Link from "next/link";
import type { Category, Tag } from "@/lib/types";

/**
 * Kategória-szűrő: valódi linkek (/hirek/kategoria/…, /hirek/tag/…), így megosztható és SEO-barát.
 * A "Mind" nem kategória, hanem az alapállapot (/).
 */
export function CategoryFilter({
  categories,
  activeCategory,
  tags = [],
  activeTag,
  className = "mb-8",
}: {
  categories: Category[];
  activeCategory?: Category | null;
  tags?: Tag[];
  activeTag?: Tag | null;
  /** Alsó térköz: a kategórianézetben kisebb, hogy a nagy cím fölött és alatt egyforma legyen a hely. */
  className?: string;
}) {
  const items = [{ id: "all", name: "Mind", href: "/", color: "var(--accent)", active: !activeCategory }].concat(
    categories.map((c) => ({ id: c.id, name: c.navName || c.name, href: `/hirek/kategoria/${c.slug}`, color: c.color, active: activeCategory?.id === c.id })),
  );
  return (
    <div className={`${className} flex flex-col gap-3 border-b-[3px] border-text pb-4`}>
      <nav aria-label="Kategória-szűrő" className="scroll-x flex gap-2.5 px-0.5 py-1">
        {items.map((i) => (
          <Link
            key={i.id}
            href={i.href}
            aria-current={i.active ? "page" : undefined}
            className="filter-btn"
            style={{ "--btn-color": i.color } as React.CSSProperties}
          >
            {i.name}
          </Link>
        ))}
      </nav>
      {activeCategory && tags.length > 0 && (
        <nav aria-label={`${activeCategory.name} tagek`} className="scroll-x flex items-center gap-2">
          <span className="flex-none font-label text-xs text-muted">TAGEK →</span>
          {tags.map((t) => {
            const on = activeTag?.id === t.id;
            return (
              <Link
                key={t.id}
                href={on ? `/hirek/kategoria/${activeCategory.slug}` : `/hirek/tag/${t.slug}`}
                aria-current={on ? "page" : undefined}
                className="tag-chip"
                style={
                  {
                    "--chip-color": activeCategory.color,
                    "--chip-bg": on ? activeCategory.color : "transparent",
                    "--chip-fg": on ? "var(--ink)" : "var(--text)",
                  } as React.CSSProperties
                }
              >
                #{t.name}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
