import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <main className="container-nf flex min-h-[50vh] flex-col items-start justify-center gap-4 py-20">
        <span className="-rotate-2 bg-accent px-3 py-1 font-label text-xs font-bold text-ink">404</span>
        <h1 className="head m-0 text-[clamp(48px,8vw,110px)]">Ez a szám nincs a lemezen</h1>
        <p className="m-0 text-muted">A keresett oldal nem létezik, vagy elköltözött.</p>
        <Link href="/" className="head border-[3px] border-text px-8 py-2 text-2xl" style={{ boxShadow: "6px 6px 0 var(--accent)" }}>Vissza a hírekhez</Link>
      </main>
    </SiteChrome>
  );
}
