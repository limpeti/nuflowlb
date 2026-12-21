import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { CardData } from "./ArticleCard";
import { Sticker } from "./Sticker";

/** 1 kiemelt cikk (16:9) + 3 másodlagos, a két oszlop mindig egyforma magas. */
export function Hero({ main, side }: { main: CardData; side: CardData[] }) {
  return (
    <section aria-labelledby="hero-title" className="hero mb-10">
      <article className="card flex-col">
        <div className="card__media aspect-video flex-none">
          <Image src={main.coverImage} alt="" fill priority sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
          <span className="absolute -left-1.5 top-5 z-[2] -rotate-2 bg-text px-3.5 py-1.5 font-label text-xs font-bold tracking-[.1em] text-bg">KIEMELT</span>
        </div>
        <div className="flex flex-col gap-3 px-6 pb-6 pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Sticker category={main.category} tilt />
            <span className="font-label text-xs uppercase text-muted">{main.tags.map((t) => `#${t.name}`).join("  ")}</span>
          </div>
          <h1 id="hero-title" className="head as-typed card__title m-0 text-[clamp(32px,3.4vw,50px)]">
            <Link href={`/hirek/${main.slug}`} className="card__link">{main.title}</Link>
          </h1>
          <p className="m-0 max-w-[62ch] text-[17px] leading-normal text-muted">{main.lead}</p>
          <p className="m-0 font-label text-xs text-muted">
            <time dateTime={main.publishedAt}>{formatDate(main.publishedAt)}</time>&nbsp;&nbsp;·&nbsp;&nbsp;{main.readingTime} PERC OLVASÁS
          </p>
        </div>
      </article>
      <div className="flex h-full flex-col" style={{ gap: "var(--gap)" }}>
        {side.map((a) => (
          <article key={a.slug} className="card flex-1 items-stretch gap-[18px] p-3.5">
            <div className="card__media side-thumb min-h-40 flex-none">
              <Image src={a.coverImage} alt="" fill sizes="200px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-col gap-[7px]">
              <span className="flex self-start"><Sticker category={a.category} /></span>
              <h2 className="side-title head as-typed card__title m-0 text-[22px] leading-[1.02]">
                <Link href={`/hirek/${a.slug}`} className="card__link">{a.title}</Link>
              </h2>
              <p className="side-lead clamp-3 m-0 text-sm leading-snug text-muted">{a.lead}</p>
              <p className="m-0 whitespace-nowrap font-label text-xs text-muted">{formatDate(a.publishedAt)}&nbsp;&nbsp;·&nbsp;&nbsp;{a.readingTime} PERC</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
