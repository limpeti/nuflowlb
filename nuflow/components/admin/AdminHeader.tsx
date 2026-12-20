"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";

const NAV = [
  { href: "/admin", label: "Cikkek", match: (p: string) => p === "/admin" || p.startsWith("/admin/cikkek") },
  { href: "/admin/tagek", label: "Tagek", match: (p: string) => p.startsWith("/admin/tagek") },
  { href: "/admin/media", label: "Média", match: (p: string) => p.startsWith("/admin/media") },
];

/** Az admin fejléce: ugyanaz a fekete keret, mint a portálon, saját menüvel. */
export function AdminHeader({ mode }: { mode: "github" | "local" | "none" }) {
  const pathname = (usePathname() || "/admin").replace(/\/$/, "") || "/admin";

  const logout = async () => {
    await fetch("/admin/api/logout/", { method: "POST" }).catch(() => {});
    window.location.href = "/admin/belepes";
  };

  return (
    <header className="sticky top-0 z-30 border-b border-chrome-line bg-chrome text-chrome-text">
      <div className="container-nf flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link href="/admin" className="flex items-baseline gap-2.5" aria-label="NuFlow admin – cikkek">
          <span className="font-head text-[32px] uppercase leading-none" style={{ fontWeight: "var(--head-w)" }}><Logo /></span>
          <span className="font-label text-[11px] font-bold text-chrome-muted">ADMIN</span>
        </Link>
        {mode === "local" && (
          <span className="-rotate-2 bg-[var(--cat-rap)] px-2 py-0.5 font-label text-[11px] font-bold text-ink" title="Nincs GITHUB_TOKEN: a mentés a helyi fájlokba történik">HELYI MÓD</span>
        )}
        <nav aria-label="Admin menü" className="order-last flex w-full gap-6 md:order-none md:w-auto">
          {NAV.map((n) => {
            const active = n.match(pathname);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-11 items-center font-head text-[20px] uppercase tracking-[.02em]"
                style={{ borderBottom: `4px solid ${active ? "var(--accent)" : "transparent"}`, fontWeight: "var(--head-w)" }}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <a href="/" target="_blank" rel="noreferrer" className="hidden min-h-11 items-center px-3 font-label text-[12px] font-bold text-chrome-muted hover:text-chrome-text sm:inline-flex">
            OLDAL ↗
          </a>
          <ThemeToggle />
          <button type="button" onClick={logout} className="min-h-11 border-2 border-chrome-line px-3 font-label text-[12px] font-bold uppercase">
            Kilépés
          </button>
        </div>
      </div>
    </header>
  );
}
