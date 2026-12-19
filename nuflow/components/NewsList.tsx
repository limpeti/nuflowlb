"use client";
import { useState } from "react";
import { ArticleCard, type CardData } from "./ArticleCard";
import { Reveal } from "./Reveal";

/** Hírrács "Még több hír" gombbal. A teljes lista statikusan generált, a gomb csak többet mutat belőle. */
export function NewsList({ items, pageSize = 8 }: { items: CardData[]; pageSize?: number }) {
  const [count, setCount] = useState(pageSize);
  const shown = items.slice(0, count);
  if (items.length === 0) return <p className="font-label text-sm text-muted">Ebben a szűrésben még nincs cikk.</p>;
  return (
    <>
      <ul className="news-grid m-0 list-none p-0">
        {shown.map((a) => (
          <Reveal as="li" key={a.slug}>
            <ArticleCard a={a} />
          </Reveal>
        ))}
      </ul>
      {count < items.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setCount((c) => c + pageSize)}
            className="head min-h-14 border-[3px] border-text bg-transparent px-10 text-[26px]"
            style={{ boxShadow: "6px 6px 0 var(--accent)" }}
          >
            Még több hír ↓
          </button>
        </div>
      )}
    </>
  );
}
