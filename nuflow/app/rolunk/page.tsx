import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FacebookIcon, InstagramIcon, MailIcon } from "@/components/Icons";
import { getCategories } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({ title: "Rólunk", description: "Kik vagyunk, és miért csináljuk a NuFlow-t. Elérhetőségek és kapcsolat.", path: "/rolunk" });

export default async function AboutPage() {
  const categories = await getCategories();
  const roles: Record<string, string> = { limpbizkit: "A fő téma", numetal: "A környezet", rap: "A gyökerek" };
  const row = "flex min-h-12 items-center justify-between gap-4 border-b border-line font-label text-[15px] hover:text-[var(--ttl-hover)]";
  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-24 pt-3.5">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Rólunk" }]} />
      <section className="relative mb-14 overflow-hidden border-b-[3px] border-text pb-8">
        <span className="inline-block -rotate-2 bg-accent px-3 py-1 font-label text-xs font-bold text-ink">RAJONGÓKTÓL RAJONGÓKNAK</span>
        <h1 className="head mb-0 mt-4 text-[clamp(64px,10vw,150px)] leading-[.86]">Rólunk</h1>
      </section>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex max-w-[680px] flex-col gap-5 text-lg">
          <p className="m-0 text-2xl font-medium leading-snug">[BEMUTATKOZÓ BEVEZETŐ – 1–2 mondat arról, kik vagytok és miért indult a NuFlow.]</p>
          <p className="m-0 text-muted">[Bemutatkozó szöveg helye: a portál története, a szerkesztők, mit találsz itt – Limp Bizkit hírek, nu metal és rap cikkek, koncertbeszámolók, média.]</p>
          <p className="m-0 text-muted">[Második bekezdés helye: hogyan lehet csatlakozni, cikket, fotót vagy tippet beküldeni.]</p>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {categories.map((c) => (
              <div key={c.id} className="bg-surface p-[18px]" style={{ borderTop: `4px solid ${c.color}` }}>
                <span className="head block text-[26px]">{c.name}</span>
                <span className="font-label text-xs uppercase text-muted">{roles[c.id] ?? ""}</span>
              </div>
            ))}
          </div>
        </div>
        <aside aria-label="Elérhetőségek" className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 bg-surface p-6" style={{ boxShadow: "7px 7px 0 var(--accent)" }}>
            <h2 className="head m-0 text-[32px]">Elérhetőség</h2>
            <a href={site.email ? `mailto:${site.email}` : "#"} className={row}><span className="flex items-center gap-3"><MailIcon />E-mail</span><span>{site.email || "[E-MAIL CÍM]"} ↗</span></a>
            <a href={site.social.facebook} className={row} target="_blank" rel="noopener"><span className="flex items-center gap-3"><FacebookIcon size={17} />Facebook</span><span>[FB OLDAL] ↗</span></a>
            <a href={site.social.instagram} className={row} target="_blank" rel="noopener"><span className="flex items-center gap-3"><InstagramIcon size={17} />Instagram</span><span>[@INSTAGRAM] ↗</span></a>
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="head m-0 text-[32px]">Írj nekünk</h2>
            <p className="m-0 text-muted">Hírtipp, fotó, koncertbeszámoló vagy csak egy jó sztori? Írj e-mailt, vagy keress minket Facebookon.</p>
            <a
              href={site.email ? `mailto:${site.email}?subject=${encodeURIComponent("NuFlow – üzenet")}` : site.social.facebook}
              className="head inline-flex min-h-[52px] items-center self-start border-[3px] border-ink bg-accent px-8 text-[22px] text-ink"
              style={{ boxShadow: "5px 5px 0 var(--text)" }}
            >
              Üzenek →
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
