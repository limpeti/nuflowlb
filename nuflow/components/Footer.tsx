import Link from "next/link";
import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon, MailIcon } from "./Icons";

export function Footer() {
  const row = "footer-link flex min-h-8 items-center gap-3.5 font-label text-sm";
  return (
    <footer className="border-t-[3px] border-chrome-text bg-chrome text-chrome-text">
      <div className="container-nf grid items-center gap-7 py-14 text-center md:grid-cols-[1fr_auto_1fr]">
        <span aria-hidden className="hidden md:block" />
        <div className="mx-auto flex max-w-[460px] flex-col items-center gap-2.5">
          <Link href="/" className="font-head text-[52px] uppercase leading-none" aria-label="NuFlow – főoldal">
            Nu<span className="text-accent">Flow</span>
          </Link>
          <p className="m-0 text-chrome-muted">
            Hangos, nyers, magyarul. limpbizkit, nu metal és rap –<br />
            amitől igazán flowba jövünk
            <span aria-hidden className="ml-1.5 inline-block h-2.5 w-2.5 rounded-full bg-accent align-middle" />
          </p>
        </div>
        <div className="flex justify-center md:justify-self-end">
          <div className="flex flex-col gap-3.5 text-left">
            <span className="mb-1 font-grotesk text-base font-bold text-chrome-text">Elérhetőség</span>
            <a href={site.email ? `mailto:${site.email}` : "/rolunk"} className={row}><MailIcon />{site.email || "[E-MAIL CÍM]"}</a>
            <a href={site.social.facebook} className={row} rel="noopener" target="_blank"><FacebookIcon size={17} />Facebook</a>
            <a href={site.social.instagram} className={row} rel="noopener" target="_blank"><InstagramIcon size={17} />Instagram</a>
          </div>
        </div>
      </div>
      <p className="m-0 border-t border-chrome-line px-6 py-3.5 text-center font-label text-xs text-chrome-muted">© 2026 NuFlow</p>
    </footer>
  );
}
