import Link from "next/link";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { PageTitle } from "@/components/admin/ui";
import { loadAdminData } from "@/lib/admin/data";
import { budapestIso, DEFAULT_AUTHOR, type ArticleDraft } from "@/lib/admin/shared";

export const metadata = { title: "Új cikk" };

export default async function NewArticlePage() {
  const d = await loadAdminData();
  if (!d.ok) return <p className="adm-status adm-status--error m-0">{d.error}</p>;
  const { snap } = d;
  const initial: ArticleDraft = {
    slug: "", title: "", lead: "", coverImage: "", coverCaption: "",
    categoryId: snap.categories[0]?.id ?? "", tagIds: [], author: DEFAULT_AUTHOR,
    publishedAt: budapestIso(), featured: false, pinned: false,
    body: [{ type: "paragraph", text: "" }],
    seo: { metaTitle: "", metaDescription: "" },
  };
  return (
    <>
      <PageTitle actions={<Link href="/admin" className="adm-btn adm-btn--ghost">← Cikkek</Link>}>Új cikk</PageTitle>
      <ArticleEditor initial={initial} categories={snap.categories} tags={snap.tags} takenSlugs={snap.articles.map((x) => x.article.slug)} />
    </>
  );
}
