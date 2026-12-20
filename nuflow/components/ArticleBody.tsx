import Image from "next/image";
import { Fragment } from "react";
import { parseRich, splitBold } from "@/lib/richtext";
import type { Block } from "@/lib/types";
import { YouTubeEmbed } from "./YouTubeEmbed";

/** Félkövér részek (**szöveg**) megjelenítése. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {splitBold(text).map((p, i) => (typeof p === "string" ? <Fragment key={i}>{p}</Fragment> : <strong key={i} className="font-bold">{p.bold}</strong>))}
    </>
  );
}

function Heading({ text }: { text: string }) {
  return <h2 className="head as-typed mt-3 -mb-1 text-[30px] leading-[1.05]">{text}</h2>;
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((it, j) => (
        <li key={j} className="flex gap-3.5">
          <span aria-hidden className="flex-none font-head text-[28px] leading-[1.2] text-accent">{ordered ? String(j + 1).padStart(2, "0") : "■"}</span>
          <span><Inline text={it} /></span>
        </li>
      ))}
    </Tag>
  );
}

/**
 * Bekezdésblokk: a szövegben lehet alcím (## …), felsorolás (- …, 1. …) és félkövér (**…**);
 * a sortörések megmaradnak, az üres sor új bekezdést kezd. Az első bekezdés iniciálét kap.
 */
function Paragraph({ text, dropCap }: { text: string; dropCap: boolean }) {
  return (
    <>
      {parseRich(text).map((n, k) => {
        if (n.kind === "heading") return <Heading key={k} text={n.text} />;
        if (n.kind === "list") return <List key={k} items={n.items} ordered={n.ordered} />;
        // Üres sor = új bekezdés, ugyanakkora térközzel, mint két bekezdésblokk között.
        return n.text.split(/\n\s*\n/).map((part, j) => {
          const first = part.charAt(0);
          if (dropCap && k === 0 && j === 0 && first && first !== "*") {
            return (
              <p key={`${k}-${j}`} className="m-0 whitespace-pre-line">
                <span aria-hidden className="float-left mr-2.5 mt-1.5 font-head text-[62px] leading-[.85] text-cat-lb">{first}</span>
                <span className="sr-only">{first}</span>
                <Inline text={part.slice(1)} />
              </p>
            );
          }
          return <p key={`${k}-${j}`} className="m-0 whitespace-pre-line"><Inline text={part} /></p>;
        });
      })}
    </>
  );
}

/** A cikk tartalomblokkjai. Új blokktípus: egy új ág itt és a Block típusban. */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-nf flex flex-col gap-4">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "paragraph":
            return <Paragraph key={i} text={b.text} dropCap={i === 0} />;
          case "heading":
            return <Heading key={i} text={b.text} />;
          case "list":
            return <List key={i} items={b.items} ordered={b.ordered} />;
          case "quote":
            return (
              <figure key={i} className="relative mx-0 my-6 border-t-[6px] border-accent bg-surface px-8 pb-7 pt-9">
                <span aria-hidden className="absolute -top-[136px] left-5 font-head text-[160px] leading-none text-accent">„</span>
                <blockquote className="m-0">
                  <p className="head as-typed m-0 whitespace-pre-line text-[38px] leading-[1.1]">{b.text}</p>
                </blockquote>
                {b.cite && <figcaption className="mt-4 font-label text-[13px] text-muted">— {b.cite}</figcaption>}
              </figure>
            );
          case "image":
            return (
              <figure key={i} className="m-0">
                <div className="relative aspect-[3/2] overflow-hidden bg-[#1a1a1c]">
                  <Image src={b.src} alt={b.alt} fill sizes="(min-width:1024px) 720px, 100vw" className="object-cover" />
                </div>
                {b.caption && <figcaption className="mt-2.5 font-label text-[13px] text-muted">▲ {b.caption}</figcaption>}
              </figure>
            );
          case "youtube":
            return (
              <figure key={i} className="m-0">
                <YouTubeEmbed videoId={b.videoId} title={b.title} />
                {b.title && <figcaption className="mt-2.5 font-label text-[13px] text-muted">▲ {b.title}</figcaption>}
              </figure>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
