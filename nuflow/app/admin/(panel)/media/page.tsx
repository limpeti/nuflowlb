import { MediaManager } from "@/components/admin/MediaManager";
import { PageTitle } from "@/components/admin/ui";
import { loadAdminData } from "@/lib/admin/data";

export const metadata = { title: "Média" };

export default async function AdminMediaPage() {
  const d = await loadAdminData();
  return (
    <>
      <PageTitle>Média</PageTitle>
      {!d.ok ? <p className="adm-status adm-status--error m-0">{d.error}</p> : <MediaManager items={d.snap.media} tags={d.snap.tags} categories={d.snap.categories} />}
    </>
  );
}
