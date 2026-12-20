"use client";
import { useId, useMemo, useState } from "react";
import { normalize } from "@/lib/search";
import type { Category, Tag } from "@/lib/types";

/**
 * Tagválasztó: a kiválasztott tagek felül (× eltávolítás), alatta kereshető javaslatok (először az aktuális kategóriáé),
 * és ha a beírt név még nem létezik, egy gombbal új tag vehető fel.
 */
export function TagPicker({
  tags,
  selected,
  categories,
  preferCategory,
  onChange,
  onCreate,
  allowCreate = true,
}: {
  tags: Tag[];
  selected: string[];
  categories: Category[];
  preferCategory?: string;
  onChange: (ids: string[]) => void;
  onCreate?: (name: string) => void;
  allowCreate?: boolean;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const byId = (tid: string) => tags.find((t) => t.id === tid);
  const catName = (cid: string | null) => (cid ? categories.find((c) => c.id === cid)?.name ?? "" : "Média");

  const suggestions = useMemo(() => {
    const nq = normalize(q);
    return tags
      .filter((t) => !selected.includes(t.id) && (!nq || normalize(t.name).includes(nq)))
      .sort((a, b) => Number(b.categoryId === preferCategory) - Number(a.categoryId === preferCategory) || a.name.localeCompare(b.name, "hu"));
  }, [tags, selected, q, preferCategory]);

  const name = q.trim();
  const exact = tags.find((t) => normalize(t.name) === normalize(name));
  const canCreate = allowCreate && onCreate && name.length > 0 && !exact;

  const add = (tid: string) => {
    onChange([...selected, tid]);
    setQ("");
  };

  return (
    <div className="flex flex-col gap-2.5">
      {selected.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Kiválasztott tagek">
          {selected.map((tid) => {
            const t = byId(tid);
            if (!t) return null;
            return (
              <li key={tid}>
                <button type="button" className="tag-chip adm-chip" aria-pressed="true" onClick={() => onChange(selected.filter((x) => x !== tid))} aria-label={`${t.name} tag eltávolítása`}>
                  #{t.name} <span aria-hidden className="ml-1.5">×</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <label htmlFor={id} className="sr-only">Tag keresése vagy új tag neve</label>
      <input
        id={id}
        className="adm-input"
        placeholder={allowCreate ? "Tag keresése vagy új tag…" : "Tag keresése…"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (exact && !selected.includes(exact.id)) add(exact.id);
          else if (canCreate) {
            onCreate!(name);
            setQ("");
          }
        }}
      />
      <div className="flex max-h-[180px] flex-wrap gap-2 overflow-y-auto p-0.5" role="group" aria-label="Választható tagek">
        {canCreate && (
          <button type="button" className="tag-chip adm-chip" style={{ "--chip-color": "var(--accent)", "--chip-bg": "var(--accent)", "--chip-fg": "var(--ink)" } as React.CSSProperties} onClick={() => { onCreate!(name); setQ(""); }}>
            + Új tag: „{name}”
          </button>
        )}
        {suggestions.map((t) => (
          <button key={t.id} type="button" className="tag-chip adm-chip" aria-pressed="false" onClick={() => add(t.id)} title={catName(t.categoryId)}>
            #{t.name}
            {t.categoryId !== preferCategory && <span className="ml-1.5 text-muted normal-case">· {catName(t.categoryId)}</span>}
          </button>
        ))}
        {!canCreate && suggestions.length === 0 && <span className="text-[14px] text-muted">Nincs több tag.</span>}
      </div>
    </div>
  );
}
