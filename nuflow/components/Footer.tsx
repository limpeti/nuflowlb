import Link from "next/link";
import { site } from "@/lib/site";
import { FacebookIcon, FlowIcon, InstagramIcon, MailIcon } from "./Icons";
import { Logo } from "./Logo";

export function Footer() {
  const row =
    "footer-link grid h-11 w-11 place-items-center border-2 border-chrome-line font-label text-sm md:flex md:h-auto md:min-h-8 md:w-auto md:items-center md:gap-3.5 md:border-0";
  return (
    <footer className="border-t-[3px] border-chrome-text bg-chrome text-chrome-text">
      <div className="container-nf grid items-center gap-7 py-14 text-center md:grid-cols-[1fr_auto_1fr]">
        <span aria-hidden className="hidden md:block" />
        <div className="mx-auto flex max-w-[460px] flex-col items-center gap-2.5">
          <Link href="/" className="font-head text-[52px] uppercase leading-none" aria-label="NuFlow – főoldal">
            <Logo />
          </Link>
          <p className="m-0 text-chrome-muted">
            Limp Bizkit hírek (NuStuff). És egy kis Nu metal & Rap.<br />
            Amitől igazán flow-ba jövünk
            <FlowIcon />
          </p>
        </div>
        <div className="flex justify-center md:justify-self-end">
          <div className="flex flex-col items-center gap-3.5 md:items-start md:text-left">
            <span className="mb-1 font-grotesk text-base font-bold text-chrome-text">Elérhetőség</span>
            {/* mobilon csak az ikonok egymás mellett, asztalin ikon + szöveg egymás alatt */}
            <div className="flex gap-2.5 md:flex-col md:gap-3.5">
              <a href={site.email ? `mailto:${site.email}` : "/rolunk"} className={row} aria-label={`E-mail: ${site.email || "írj nekünk"}`}><MailIcon /><span className="hidden md:inline">{site.email || "[E-MAIL CÍM]"}</span></a>
              <a href={site.social.facebook} className={row} rel="noopener" target="_blank" aria-label="NuFlow a Facebookon"><FacebookIcon size={17} /><span className="hidden md:inline">Facebook</span></a>
              {site.social.instagram && <a href={site.social.instagram} className={row} rel="noopener" target="_blank" aria-label="NuFlow az Instagramon"><InstagramIcon size={17} /><span className="hidden md:inline">Instagram</span></a>}
            </div>
          </div>
        </div>
      </div>
      <p className="m-0 border-t border-chrome-line px-6 py-3.5 text-center font-label text-xs text-chrome-muted">© 2026 NuFlow</p>
    </footer>
  );
}
