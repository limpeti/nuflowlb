import Image from "next/image";
import type { Block } from "@/lib/types";
import { YouTubeEmbed } from "./YouTubeEmbed";

/** A cikk tartalomblokkjai. Új blokktípus: egy új ág itt és a Block típusban. */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-nf flex flex-col gap-[22px]">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "paragraph":
            return i === 0 ? (
              <p key={i} className="m-0">
                <span aria-hidden className="float-left mr-2.5 mt-1.5 font-head text-[62px] leading-[.85] text-cat-lb">{b.text.charAt(0)}</span>
                <span className="sr-only">{b.text.charAt(0)}</span>
                {b.text.slice(1)}
              </p>
            ) : (
              <p key={i} className="m-0">{b.text}</p>
            );
          case "heading":
            return <h2 key={i} className="head mt-4 mb-0 text-[44px] leading-none">{b.text}</h2>;
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={i} className="m-0 flex list-none flex-col gap-3 p-0">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3.5">
                    <span aria-hidden className="flex-none font-head text-[28px] leading-[1.2] text-accent">{b.ordered ? String(j + 1).padStart(2, "0") : "■"}</span>
                    <span>{it}</span>
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <figure key={i} className="relative mx-0 my-6 border-t-[6px] border-accent bg-surface px-8 pb-7 pt-9">
                <span aria-hidden className="absolute -top-[136px] left-5 font-head text-[160px] leading-none text-accent">„</span>
                <blockquote className="m-0">
                  <p className="head m-0 text-[38px] leading-[1.1]">{b.text}</p>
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
