import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MediaGallery } from "@/components/MediaGallery";
import { getMedia, getTags } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Média", description: "Fotók, klipek és koncertfelvételek – Limp Bizkit, nu metal és rap a NuFlow-n.", path: "/media" });

export default async function MediaPage() {
  const [items, tags] = await Promise.all([getMedia(), getTags()]);
  return (
    <main className="container-nf pb-24 pt-3.5">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Média" }]} />
      <div className="mb-5 flex flex-wrap items-end gap-6 border-b-[3px] border-text pb-4">
        <h1 className="head m-0 text-[clamp(44px,6vw,88px)] leading-[.9]">Média</h1>
        <p className="mb-2 max-w-[40ch] text-muted">Fotók, klipek, koncertfelvételek. Szűrj címkére, kattints a nagyításhoz.</p>
        <span className="mb-2.5 ml-auto -rotate-2 bg-accent px-3 py-1 font-label text-xs font-bold text-ink">{String(items.length).padStart(2, "0")} ELEM</span>
      </div>
      <MediaGallery items={items} tags={tags} />
    </main>
  );
}
