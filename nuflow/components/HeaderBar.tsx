"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/lib/site";
import { CloseIcon, FacebookIcon, FlowIcon, InstagramIcon, MenuIcon } from "./Icons";

/** Ragadós fejléc: görgetéskor kompaktabb lesz; mobilon teljes képernyős menü. */
export function HeaderBar() {
  const pathname = usePathname() || "/";
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (match: string, href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/hirek") : pathname.startsWith(match);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-chrome-line bg-chrome text-chrome-text">
        <div
          className="container-nf flex items-center gap-6 transition-[padding] duration-300"
          style={{ paddingBlock: compact ? 10 : 20 }}
        >
          <Link href="/" className="flex min-w-0 items-center gap-3.5" aria-label="NuFlow – főoldal">
            <span
              className="font-head uppercase leading-none transition-[font-size] duration-300"
              style={{ fontSize: compact ? 32 : 46, fontWeight: "var(--head-w)" }}
            >
              Nu<span className="text-accent">Flow</span>
            </span>
            <span className="hidden border-l-2 border-chrome-line pl-3.5 font-grotesk text-[13px] leading-tight md:block">
              <span className="block text-chrome-text">{site.tagline}</span>
              <span className="block whitespace-nowrap text-chrome-muted">{site.subTagline}<FlowIcon size={15} /></span>
            </span>
          </Link>

          <nav aria-label="Főmenü" className="ml-auto hidden items-center gap-7 md:flex">
            {nav.map((n) => {
              const active = isActive(n.match, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className="font-head py-2 text-[22px] uppercase tracking-[.02em]"
                  style={{ borderBottom: `4px solid ${active ? "var(--accent)" : "transparent"}`, fontWeight: "var(--head-w)" }}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex gap-1.5 md:ml-0">
            <a href={site.social.facebook} aria-label="NuFlow a Facebookon" className="grid h-11 w-11 place-items-center border-2 border-chrome-line" rel="noopener" target="_blank">
              <FacebookIcon />
            </a>
            <a href={site.social.instagram} aria-label="NuFlow az Instagramon" className="grid h-11 w-11 place-items-center border-2 border-chrome-line" rel="noopener" target="_blank">
              <InstagramIcon />
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Menü megnyitása"
              aria-expanded={open}
              aria-controls="mobil-menu"
              className="grid h-11 w-11 place-items-center bg-accent text-ink md:hidden"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="mobil-menu" role="dialog" aria-modal="true" aria-label="Menü" className="fixed inset-0 z-[70] flex flex-col bg-accent px-6 py-5 text-ink" style={{ minHeight: "100dvh" }}>
          <div className="flex items-center justify-between">
            <span className="font-head text-[34px] uppercase leading-none">
              Nu<span className="ml-1 bg-ink px-1 text-accent">Flow</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Menü bezárása" className="grid h-12 w-12 place-items-center bg-ink text-accent" autoFocus>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Mobil menü" className="mt-14 flex flex-col">
            {nav.map((n, i) => (
              <Link key={n.href} href={n.href} className="flex items-center justify-between border-b-[3px] border-ink py-1 font-head text-[76px] uppercase leading-[1.04]">
                {n.label} <span className="font-label text-sm">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex gap-2.5">
            <a href={site.social.facebook} className="label grid min-h-12 flex-1 place-items-center bg-ink text-[13px] text-accent">Facebook</a>
            <a href={site.social.instagram} className="label grid min-h-12 flex-1 place-items-center border-[3px] border-ink text-[13px]">Instagram</a>
          </div>
          <p className="mt-3 font-grotesk text-[13px]">{site.tagline}<br />{site.subTagline}</p>
        </div>
      )}
    </>
  );
}
