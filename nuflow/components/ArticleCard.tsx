import Image from "next/image";
import Link from "next/link";
import type { Article, Category, Tag } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Sticker } from "./Sticker";

export type CardData = Pick<Article, "slug" | "title" | "lead" | "coverImage" | "publishedAt" | "readingTime"> & {
  category: Category;
  tags: Pick<Tag, "id" | "name">[];
};

/** Hírkártya: egyforma méret, 16:9 kép, matrica, tagek, cím (hoverre piros), lead (max 3 sor), dátum + olvasási idő. */
export function ArticleCard({ a, priority }: { a: CardData; priority?: boolean }) {
  return (
    <article className="card h-full flex-col">
      <div className="card__media aspect-video flex-none">
        <Image src={a.coverImage} alt="" fill sizes="(min-width:1200px) 25vw, (min-width:768px) 50vw, 100vw" className="object-cover" priority={priority} />
        <span className="absolute left-3.5 top-3.5 z-[2]"><Sticker category={a.category} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-4">
        {a.tags.length > 0 && <p className="m-0 font-label text-xs uppercase text-muted">{a.tags.map((t) => `#${t.name}`).join("  ")}</p>}
        <h3 className="head as-typed card__title m-0 text-2xl">
          <Link href={`/hirek/${a.slug}`} className="card__link">{a.title}</Link>
        </h3>
        <p className="clamp-3 m-0 text-[15px] leading-normal text-muted">{a.lead}</p>
        <p className="m-0 mt-auto border-t border-line pt-2.5 font-label text-xs text-muted">
          <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>&nbsp;&nbsp;·&nbsp;&nbsp;{a.readingTime} PERC
        </p>
      </div>
    </article>
  );
}
