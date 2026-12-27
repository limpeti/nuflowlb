import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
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
        <span aria-hidden className="pointer-events-none absolute -right-5 -top-2.5 font-head text-[260px] leading-[.8] text-transparent" style={{ WebkitTextStroke: "2px var(--line)" }}>HU</span>
        <span className="relative inline-block -rotate-2 bg-accent px-3 py-1 font-label text-xs font-bold text-ink">RAJONGÓKTÓL RAJONGÓKNAK</span>
        <h1 className="head relative mb-0 mt-4 text-[clamp(44px,6vw,88px)] leading-[.9]">Rólunk</h1>
      </section>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex max-w-[680px] flex-col gap-5 text-lg">
          <p className="m-0 text-2xl font-medium leading-snug">2027 van, és még nem halt ki a nu metal műfaj. Sőt, már-már olyan érzésünk van, mintha újra a fénykorát élné világszerte.</p>
          <p className="m-0 text-muted">Nekünk, mint őskori Limp Bizkit rajongóknak van egy kis hiányérzetünk a hazai hírfolyamokkal kapcsolatban. A nagyobb tőrténéseket közlik a magyar portálok, de sok újdonság van, amit csak külföldi fan csoportokból lehet begyűjteni. Gondoltuk, összedobunk egy weboldalt, ahol ezeket magyarul, egy helyen hozzuk le, kicsit frissebb, mai formában, mint a 2000-es évekbeli fan oldalak.</p>
          <p className="m-0 text-muted">Láthatóan most nagyon forró a banda: telt házas stadionkoncertek, legnagyobb fesztiválok headlinerei, és a fiatalok is újra felfedezték maguknak. Ki gondolta volna? Persze nincs már meg az a régi nyers őrület, de ez a korral járó természetes átalakulás. A végső lökést a Budapest Aréna-koncert bejelentése adta meg.</p>
          <p className="m-0 text-muted">A kezdet: az oldal fő vonala a Limp Bizkit, de nem akarjuk teljesen lekorlátozni magunkat. Más nu metal bandákat is szeretünk, ezért érintőlegesen velük is foglalkozunk. Mivel a nu metal kevert műfaj, ezért rap/hiphop témában is hozunk újdonságokat. És nincs kizárva, hogy megszólalunk más témákkal kapcsolatban is (off topic).</p>
          <p className="m-0 text-2xl font-medium leading-snug">Minden, ami új és flow-ba hoz! 🤘</p>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {categories.map((c) => (
              <div key={c.id} className="bg-surface p-[18px]" style={{ borderTop: `4px solid ${c.color}` }}>
                <span className="head block text-[26px]">{c.name}</span>
                <span className="font-label text-xs uppercase text-muted">{roles[c.id] ?? ""}</span>
              </div>
            ))}
          </div>
        </div>
        <aside aria-label="Elérhetőségek és kapcsolat" className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 bg-surface p-6" style={{ boxShadow: "7px 7px 0 var(--accent)" }}>
            <h2 className="head m-0 text-[32px]">Elérhetőség</h2>
            {site.email ? <CopyEmail email={site.email} /> : <span className={row}><span>E-mail</span><span>[E-MAIL CÍM]</span></span>}
            <a href={site.social.facebook} className={site.social.instagram ? row : `${row} border-b-0`} target="_blank" rel="noopener"><span>Facebook</span><span>facebook.com/nuflow.hu ↗</span></a>
            {site.social.instagram && <a href={site.social.instagram} className={`${row} border-b-0`} target="_blank" rel="noopener"><span>Instagram</span><span>{site.social.instagram.replace(/^https?:\/\/(www\.)?/, "")} ↗</span></a>}
          </div>
          <ContactForm email={site.email} />
        </aside>
      </div>
    </main>
  );
}
