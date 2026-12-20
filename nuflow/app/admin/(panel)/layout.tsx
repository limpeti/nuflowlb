import { AdminHeader } from "@/components/admin/AdminHeader";
import { requireAdminPage } from "@/lib/admin/auth";
import { storeMode } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <>
      <a href="#admin-tartalom" className="skip-link">Ugrás a tartalomra</a>
      <AdminHeader mode={storeMode()} />
      <main id="admin-tartalom" className="container-nf pb-24 pt-8">{children}</main>
    </>
  );
}
