import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SearchClient } from "@/components/SearchClient";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: "Keresés", description: "Keresés a NuFlow cikkei között.", path: "/kereses" }),
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <main className="container-nf pb-24 pt-3.5">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Keresés" }]} />
      <div className="mb-6 border-b-[3px] border-text pb-4">
        <h1 className="head m-0 text-[clamp(44px,6vw,88px)] leading-[.9]">Keresés</h1>
      </div>
      <Suspense fallback={<p className="font-label text-xs text-muted">Betöltés…</p>}>
        <SearchClient />
      </Suspense>
    </main>
  );
}
