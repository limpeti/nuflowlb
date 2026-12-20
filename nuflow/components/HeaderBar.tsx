"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/lib/site";
import { CloseIcon, FacebookIcon, FlowIcon, InstagramIcon, MenuIcon } from "./Icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

/** Ragadós fejléc: görgetéskor kompaktabb lesz; mobilon teljes képernyős menü. */
export function HeaderBar() {
  const pathname = usePathname() || "/";
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Hiszterézis: 120 px felett zsugorodik, csak 40 px alatt nő vissza. A kettő közti sáv nagyobb,
    // mint amennyit a fejléc magassága változik (~34 px), így a böngésző görgetés-korrekciója
    // (scroll anchoring) nem tudja oda-vissza billegtetni – ez okozta az ugrálást mobilon.
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setCompact((c) => (c ? y > 40 : y > 120));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (match: string, href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/hirek") : pathname.startsWith(match);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-chrome-line bg-chrome text-chrome-text [overflow-anchor:none]">
        <div
          className="container-nf flex items-center gap-6 transition-[padding] duration-300"
          style={{ paddingBlock: compact ? 10 : 20 }}
        >
          <Link href="/" className="flex min-w-0 items-center gap-3.5" aria-label="NuFlow – főoldal">
            <span
              className="font-head whitespace-nowrap uppercase leading-none transition-[font-size] duration-300"
              style={{ fontSize: compact ? 32 : 46, fontWeight: "var(--head-w)" }}
            >
              <Logo />
            </span>
            <span className="hidden max-w-[260px] border-l-2 border-chrome-line pl-3.5 font-grotesk text-[13px] leading-tight md:block">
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
            <ThemeToggle />
            <a href={site.social.facebook} aria-label="NuFlow a Facebookon" className="hidden h-11 w-11 place-items-center border-2 border-chrome-line md:grid" rel="noopener" target="_blank">
              <FacebookIcon />
            </a>
            <a href={site.social.instagram} aria-label="NuFlow az Instagramon" className="hidden h-11 w-11 place-items-center border-2 border-chrome-line md:grid" rel="noopener" target="_blank">
              <InstagramIcon />
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Menü bezárása" : "Menü megnyitása"}
              aria-expanded={open}
              aria-controls="mobil-menu"
              className="grid h-11 w-11 place-items-center bg-accent text-ink md:hidden"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {open && (
          <>
            <div aria-hidden className="fixed inset-0 -z-10 bg-[rgba(11,11,12,.55)] md:hidden" onClick={() => setOpen(false)} />
            <div
              id="mobil-menu"
              className="absolute inset-x-0 top-full border-b-[3px] border-t border-b-accent border-t-chrome-line bg-chrome px-5 pb-5 pt-1 md:hidden"
              style={{ boxShadow: "0 24px 40px rgba(0,0,0,.35)" }}
            >
              <nav aria-label="Mobil menü" className="flex flex-col">
                {nav.map((n, i) => {
                  const active = isActive(n.match, n.href);
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className="flex min-h-[58px] items-center justify-between border-b border-chrome-line font-head text-[28px] uppercase leading-none"
                      style={{ color: active ? "var(--accent)" : "var(--chrome-text)" }}
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="font-label text-xs text-chrome-muted">{String(i + 1).padStart(2, "0")}</span>
                        {n.label}
                      </span>
                      <span aria-hidden className="font-label text-lg text-chrome-muted">→</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-4 flex gap-2.5">
                <a href={site.social.facebook} target="_blank" rel="noopener" className="label flex min-h-11 flex-1 items-center justify-center gap-2 border-2 border-chrome-line text-xs"><FacebookIcon size={16} />Facebook</a>
                <a href={site.social.instagram} target="_blank" rel="noopener" className="label flex min-h-11 flex-1 items-center justify-center gap-2 border-2 border-chrome-line text-xs"><InstagramIcon size={16} />Instagram</a>
              </div>
            </div>
          </>
        )}
      </header>

    </>
  );
}
