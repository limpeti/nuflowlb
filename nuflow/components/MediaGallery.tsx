"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { MediaItem, Tag } from "@/lib/types";
import { ArrowIcon, CloseIcon, PlayIcon } from "./Icons";

/** Masonry rács fotókkal és videókkal, címkeszűrővel; kattintásra lightbox / videó-modal léptető nyilakkal. */
export function MediaGallery({ items, tags }: { items: MediaItem[]; tags: Tag[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const usedTags = useMemo(() => tags.filter((t) => items.some((m) => m.tags.includes(t.id))), [items, tags]);
  const list = useMemo(() => items.filter((m) => !tag || m.tags.includes(tag)), [items, tag]);
  const idx = list.findIndex((m) => m.id === openId);
  const open = idx >= 0 ? list[idx] : null;
  const name = (id: string) => tags.find((t) => t.id === id)?.name ?? id;

  const step = useCallback(
    (d: number) => {
      if (!list.length) return;
      const i = ((idx < 0 ? 0 : idx) + d + list.length) % list.length;
      setOpenId(list[i].id);
    },
    [idx, list],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  const chip = (on: boolean) =>
    ({ "--chip-color": "var(--accent)", "--chip-bg": on ? "var(--accent)" : "transparent", "--chip-fg": on ? "var(--ink)" : "var(--text)" }) as React.CSSProperties;

  return (
    <>
      <div role="group" aria-label="Média címkeszűrő" className="scroll-x flex gap-2 px-0.5 pb-6 pt-1">
        <button type="button" className="tag-chip" style={chip(!tag)} aria-pressed={!tag} onClick={() => setTag(null)}>Mind</button>
        {usedTags.map((t) => (
          <button key={t.id} type="button" className="tag-chip" style={chip(tag === t.id)} aria-pressed={tag === t.id} onClick={() => setTag(t.id)}>
            #{t.name}
          </button>
        ))}
      </div>

      <div className="masonry">
        {list.map((m) => (
          <button key={m.id} type="button" onClick={() => setOpenId(m.id)} aria-label={`${m.type === "youtube" ? "Videó megnyitása" : "Fotó nagyítása"}: ${m.title}`} className="card block w-full flex-col p-0 text-left">
            <span className="card__media block" style={{ aspectRatio: `${m.width} / ${m.height}` }}>
              <Image src={m.thumbnail} alt="" fill sizes="(min-width:1440px) 25vw, (min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover" />
              {m.type === "youtube" && (
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-16 w-16 place-items-center bg-accent text-ink" style={{ boxShadow: "4px 4px 0 #ededed" }}><PlayIcon size={26} /></span>
                </span>
              )}
              <span className="absolute left-3 top-3 -rotate-2 bg-[#ededed] px-2 py-0.5 font-label text-[11px] font-bold text-ink">{m.type === "youtube" ? "▶ VIDEÓ" : "FOTÓ"}</span>
            </span>
            <span className="flex flex-col gap-1 px-3.5 pb-3.5 pt-3">
              <span className="head card__title text-xl leading-[1.05]">{m.title}</span>
              <span className="font-label text-[11px] uppercase text-muted">{m.tags.map((t) => `#${name(t)}`).join("  ")}</span>
            </span>
          </button>
        ))}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.title} className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[rgba(11,11,12,.94)] p-6 text-[#ededed]">
          <button type="button" onClick={() => setOpenId(null)} aria-label="Bezárás" className="absolute right-5 top-5 grid h-[52px] w-[52px] place-items-center bg-accent text-ink" autoFocus>
            <CloseIcon />
          </button>
          <div className="relative flex w-[min(1000px,100%)] justify-center">
            <button type="button" onClick={() => step(-1)} aria-label="Előző elem" className="absolute left-2 top-1/2 z-[2] grid h-14 w-14 -translate-y-1/2 place-items-center border-[3px] border-ink bg-accent text-ink xl:-left-[76px]" style={{ boxShadow: "4px 4px 0 #ededed" }}>
              <ArrowIcon dir="left" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Következő elem" className="absolute right-2 top-1/2 z-[2] grid h-14 w-14 -translate-y-1/2 place-items-center border-[3px] border-ink bg-accent text-ink xl:-right-[76px]" style={{ boxShadow: "4px 4px 0 #ededed" }}>
              <ArrowIcon dir="right" />
            </button>
            {open.type === "youtube" && /^[A-Za-z0-9_-]{11}$/.test(open.src) ? (
              <div className="relative aspect-video w-full border-[3px] border-[#ededed]">
                <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${open.src}?autoplay=1&rel=0`} title={open.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <div className="relative w-full border-[3px] border-[#ededed]" style={{ aspectRatio: `${open.width} / ${open.height}`, maxHeight: "74dvh", maxWidth: `calc(74dvh * ${open.width / open.height})` }}>
                <Image src={open.src.startsWith("/") ? open.src : open.thumbnail} alt={open.alt} fill sizes="1000px" className="object-contain" />
              </div>
            )}
          </div>
          <div className="flex w-[min(1000px,100%)] flex-wrap items-baseline justify-between gap-5">
            <span className="head text-[32px] leading-[1.05]">{open.title}</span>
            <span className="font-label text-xs text-[#8a8a8f]">
              {open.tags.map((t) => `#${name(t)}`).join("  ")}  ·  <span className="text-[#ededed]">{idx + 1} / {list.length}</span>
            </span>
          </div>
        </div>
      )}
    </>
  );
}
