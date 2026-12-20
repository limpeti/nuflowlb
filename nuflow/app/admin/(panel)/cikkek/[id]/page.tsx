import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { PageTitle } from "@/components/admin/ui";
import { loadAdminData } from "@/lib/admin/data";
import { draftFromArticle } from "@/lib/admin/shared";

export const metadata = { title: "Cikk szerkesztése" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await loadAdminData();
  if (!d.ok) return <p className="adm-status adm-status--error m-0">{d.error}</p>;
  const { snap } = d;
  const entry = snap.articles.find((x) => x.article.id === decodeURIComponent(id));
  if (!entry) notFound();
  const a = entry.article;
  return (
    <>
      <PageTitle actions={<Link href="/admin" className="adm-btn adm-btn--ghost">← Cikkek</Link>}>Cikk szerkesztése</PageTitle>
      <ArticleEditor
        // mentés után (új updatedAt) a szerkesztő a friss adatokkal indul újra
        key={`${a.id}-${a.updatedAt ?? ""}`}
        id={a.id}
        initial={draftFromArticle(a)}
        categories={snap.categories}
        tags={snap.tags}
        takenSlugs={snap.articles.filter((x) => x !== entry).map((x) => x.article.slug)}
      />
    </>
  );
}
