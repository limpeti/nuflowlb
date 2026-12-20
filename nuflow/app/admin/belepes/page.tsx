import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/Logo";
import { isAdmin } from "@/lib/admin/auth";
import { configProblems } from "@/lib/admin/config";

export const metadata = { title: "Belépés" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const problems = configProblems();
  return (
    <main className="grid min-h-dvh place-items-center bg-chrome px-6 py-16 text-chrome-text">
      <div className="flex w-full max-w-[400px] flex-col gap-7">
        <div className="flex items-baseline gap-3">
          <span className="font-head text-[52px] uppercase leading-none" style={{ fontWeight: "var(--head-w)" }}><Logo /></span>
          <span className="font-label text-xs font-bold text-chrome-muted">ADMIN</span>
        </div>
        {problems.length > 0 ? (
          <div className="border-l-[6px] border-[var(--cat-lb)] bg-[var(--chrome-surface)] p-4 text-[15px]">
            <p className="m-0 mb-2 font-label text-xs font-bold">BEÁLLÍTÁSI HIBA</p>
            <ul className="m-0 pl-5">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
