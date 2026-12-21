import Link from "next/link";
import { ArticleList } from "@/components/admin/ArticleList";
import { FlashLine, PageTitle } from "@/components/admin/ui";
import { loadAdminData } from "@/lib/admin/data";

export const metadata = { title: "Cikkek" };

export default async function AdminArticlesPage() {
  const d = await loadAdminData();
  return (
    <>
      <PageTitle actions={<Link href="/admin/cikkek/uj" className="adm-btn adm-btn--primary">+ Új cikk</Link>}>Cikkek</PageTitle>
      <FlashLine />
      {!d.ok ? (
        <p className="adm-status adm-status--error m-0">{d.error}</p>
      ) : (
        <ArticleList
          articles={d.snap.articles.map(({ article: a }) => ({
            id: a.id, slug: a.slug, title: a.title, coverImage: a.coverImage, categoryId: a.categoryId,
            publishedAt: a.publishedAt, featured: Boolean(a.featured), pinned: Boolean(a.pinned), tagCount: a.tagIds.length,
          }))}
          categories={d.snap.categories}
        />
      )}
    </>
  );
}
