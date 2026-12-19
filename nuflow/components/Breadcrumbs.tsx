import Link from "next/link";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Morzsamenü" className="mb-3.5 font-label text-[13px] text-muted">
      <ol className="m-0 flex list-none flex-wrap gap-2.5 p-0">
        {items.map((c, i) => (
          <li key={i} className="flex gap-2.5">
            {c.href ? (
              <Link href={c.href} className="hover:text-[var(--ttl-hover)]">{c.name}</Link>
            ) : (
              <span aria-current="page" className="text-text">{c.name}</span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
