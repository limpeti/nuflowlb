"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/format";
import { normalize } from "@/lib/search";
import type { Category } from "@/lib/types";
import { Sticker } from "../Sticker";
import { adminSrc } from "./client";

export type ArticleRow = {
  id: string; slug: string; title: string; coverImage: string; categoryId: string;
  publishedAt: string; featured: boolean; pinned: boolean; tagCount: number;
};

export function ArticleList({ articles, categories }: { articles: ArticleRow[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const list = useMemo(() => {
    const words = normalize(q).split(/\s+/).filter(Boolean);
    return articles.filter((a) => (!cat || a.categoryId === cat) && words.every((w) => normalize(a.title).includes(w)));
  }, [articles, q, cat]);
  const catOf = (id: string) => categories.find((c) => c.id === id);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="adm-q">Keresés a címekben</label>
        <input id="adm-q" type="search" placeholder="Keresés a címekben…" value={q} onChange={(e) => setQ(e.target.value)} className="adm-input max-w-[360px] flex-1" />
        <label className="sr-only" htmlFor="adm-cat">Kategória</label>
        <select id="adm-cat" value={cat} onChange={(e) => setCat(e.target.value)} className="adm-input w-auto min-w-[180px]">
          <option value="">Minden kategória</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <span className="ml-auto self-center font-label text-[12px] text-muted">{list.length} / {articles.length} CIKK</span>
      </div>

      {list.length === 0 ? (
        <p className="m-0 text-muted">Nincs találat.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {list.map((a) => {
            const c = catOf(a.categoryId);
            return (
              <li key={a.id} className="flex items-center gap-4 border-b border-line py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={adminSrc(a.coverImage)} alt="" width={112} height={63} loading="lazy" className="adm-thumb aspect-video w-[112px] flex-none max-sm:w-[84px]" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {c && <Sticker category={c} />}
                    {a.pinned && <span className="font-label text-[11px] font-bold text-text">■ FŐ CIKK (RÖGZÍTVE)</span>}
                    {a.featured && <span className="font-label text-[11px] font-bold text-muted">★ KIEMELT</span>}
                  </div>
                  <Link href={`/admin/cikkek/${a.id}`} className="head as-typed card__title text-[22px] leading-[1.05] hover:text-[var(--ttl-hover)]">{a.title}</Link>
                  <span className="font-label text-[12px] text-muted">
                    {formatDate(a.publishedAt)} · {a.tagCount} TAG · /hirek/{a.slug}
                  </span>
                </div>
                <div className="hidden flex-none gap-2 sm:flex">
                  <a href={`/hirek/${a.slug}/`} target="_blank" rel="noreferrer" className="adm-btn adm-btn--ghost adm-btn--sm" aria-label={`${a.title} megnyitása az oldalon`}>Megnyitás ↗</a>
                  <Link href={`/admin/cikkek/${a.id}`} className="adm-btn adm-btn--sm">Szerkesztés</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
