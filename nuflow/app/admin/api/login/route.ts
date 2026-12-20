import { cookies } from "next/headers";
import { checkPassword, createSessionValue, sameOrigin, SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin/auth";
import { adminConfig } from "@/lib/admin/config";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Érvénytelen kérés." }, { status: 403 });

  const cfg = adminConfig();
  if (!cfg.password || cfg.secret.length < 32) {
    return Response.json({ error: "Az admin nincs beállítva (ADMIN_PASSWORD, SESSION_SECRET)." }, { status: 500 });
  }
  const { password } = (await req.json().catch(() => ({}))) as { password?: unknown };
  if (typeof password !== "string" || !checkPassword(password)) {
    // Lassítás: a jelszó gépi próbálgatását nehezíti.
    await new Promise((r) => setTimeout(r, 1200));
    return Response.json({ error: "Hibás jelszó." }, { status: 401 });
  }
  (await cookies()).set(SESSION_COOKIE, createSessionValue(), sessionCookieOptions);
  return Response.json({ ok: true });
}
