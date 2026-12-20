"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchDocs, type SearchDoc } from "@/lib/search";
import { ArticleCard } from "./ArticleCard";

/** Keresőoldal: a /search-index.json-ban keres, a kifejezést az URL-ben tartja (?q=…), így megosztható. */
export function SearchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setDocs)
      .catch(() => setError(true));
  }, []);

  // URL frissítése gépelés közben (rövid késleltetéssel)
  useEffect(() => {
    const t = setTimeout(() => router.replace(q.trim() ? `/kereses/?q=${encodeURIComponent(q.trim())}` : "/kereses/", { scroll: false }), 300);
    return () => clearTimeout(t);
  }, [q, router]);

  const results = useMemo(() => (docs ? searchDocs(docs, q) : []), [docs, q]);
  const searching = q.trim().length > 1;

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-8 flex border-[3px] border-text bg-surface" style={{ boxShadow: "6px 6px 0 var(--accent)" }}>
        <label htmlFor="kereses-mezo" className="sr-only">Keresés a cikkek között</label>
        <input
          ref={input}
          id="kereses-mezo"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Pl. adidas, Wes Borland, koncert…"
          autoComplete="off"
          className="search-input min-h-14 min-w-0 flex-1 bg-transparent px-5 text-lg outline-none placeholder:text-muted"
        />
        {q && (
          <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} aria-label="Keresés törlése" className="label px-4 text-xs text-muted">
            Törlés
          </button>
        )}
      </form>

      <p aria-live="polite" className="mb-6 font-label text-xs uppercase text-muted">
        {error ? "A keresés most nem érhető el." : !docs ? "Betöltés…" : searching ? `${results.length} találat` : "Írj be legalább 2 betűt."}
      </p>

      {searching && docs && results.length === 0 && (
        <p className="text-lg text-muted">Erre nincs találat. Próbáld rövidebben, vagy más szóval.</p>
      )}
      {results.length > 0 && (
        <ul className="news-grid m-0 list-none p-0">
          {results.map((d) => (
            <li key={d.slug}>
              <ArticleCard a={d} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
