import Link from "next/link";
import { getArticles } from "@/lib/content";
import { formatDate } from "@/lib/format";

/** "Friss" sáv: lassan fut, hoverre/fókuszra megáll. A lista kétszer szerepel a folyamatos görgetéshez. */
export async function Ticker() {
  const items = await getArticles({ limit: 7 });
  const row = (hidden: boolean) =>
    items.map((a) => (
      <Link
        key={(hidden ? "b-" : "a-") + a.id}
        href={`/hirek/${a.slug}`}
        tabIndex={hidden ? -1 : undefined}
        aria-hidden={hidden || undefined}
        className="whitespace-nowrap px-7 hover:underline"
      >
        <span className="opacity-60">{formatDate(a.publishedAt)}</span>&nbsp;&nbsp;{a.title}
      </Link>
    ));
  return (
    <div
      className="ticker flex h-[38px] items-center overflow-hidden border-b border-chrome-line font-label text-[13px]"
      style={{ background: "var(--ticker-bg)", color: "var(--ticker-text)" }}
    >
      <div className="flex h-full flex-none items-center bg-accent px-3.5 font-bold tracking-[.08em] text-ink">FRISS ●</div>
      <nav aria-label="Friss címek" className="min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track">
          {row(false)}
          {row(true)}
        </div>
      </nav>
    </div>
  );
}
