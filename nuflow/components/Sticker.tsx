import type { Category } from "@/lib/types";

/**
 * Kategóriamatrica. A Limp Bizkit az oldal "alap" kategóriája, ezért visszafogott (fekete, kis piros négyzettel);
 * a többi kategória kitöltött, döntött színes matricát kap, hogy kiugorjon.
 */
export const HOME_CATEGORY = "limpbizkit";

export function Sticker({ category, tilt, className = "" }: { category: Category; tilt?: boolean; className?: string }) {
  const home = category.id === HOME_CATEGORY;
  const style = home
    ? ({ "--sticker-bg": "var(--ink)", "--sticker-fg": "#ededed", "--sticker-border": "#3a3a40" } as React.CSSProperties)
    : ({ "--sticker-bg": category.color, "--sticker-border": category.color } as React.CSSProperties);
  return (
    <span className={`sticker ${tilt || !home ? "sticker--tilt" : ""} ${className}`} style={style}>
      {home && <span className="sticker__dot" aria-hidden />}
      {category.name}
    </span>
  );
}
