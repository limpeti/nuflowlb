import { TagManager } from "@/components/admin/TagManager";
import { PageTitle } from "@/components/admin/ui";
import { loadAdminData } from "@/lib/admin/data";

export const metadata = { title: "Tagek" };

export default async function AdminTagsPage() {
  const d = await loadAdminData();
  return (
    <>
      <PageTitle>Tagek</PageTitle>
      {!d.ok ? (
        <p className="adm-status adm-status--error m-0">{d.error}</p>
      ) : (
        <TagManager
          tags={d.snap.tags}
          categories={d.snap.categories}
          articles={d.snap.articles.map(({ article: a }) => ({ id: a.id, title: a.title, categoryId: a.categoryId, tagIds: a.tagIds, publishedAt: a.publishedAt }))}
          mediaTags={d.snap.media.map((m) => m.tags)}
        />
      )}
    </>
  );
}
