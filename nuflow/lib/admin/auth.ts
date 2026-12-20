import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminConfig } from "./config";

/** Egyetlen admin: jelszó (ADMIN_PASSWORD) → aláírt, JavaScriptből nem olvasható süti. */
export const SESSION_COOKIE = "nf_admin";
export const SESSION_DAYS = 7;

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  // Hash-ek összehasonlítása: azonos hossz, időzítésfüggetlen.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input: string): boolean {
  const { password } = adminConfig();
  return Boolean(password) && safeEqual(input, password);
}

export function createSessionValue(): string {
  const { secret } = adminConfig();
  const exp = String(Date.now() + SESSION_DAYS * 864e5);
  return `${exp}.${sign(exp, secret)}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  const { secret } = adminConfig();
  if (!value || secret.length < 32) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp, secret));
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/admin",
  maxAge: SESSION_DAYS * 86400,
};

export async function isAdmin(): Promise<boolean> {
  return verifySessionValue((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Admin oldalak elején: belépés nélkül a belépő oldalra irányít. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/admin/belepes");
}

/**
 * API-végpontok elején. Ellenőrzi a sütit, és módosító kérésnél azt is, hogy a kérés a saját oldalunkról jön (CSRF ellen).
 * Hiba esetén a visszaadott Response-t kell továbbadni.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return Boolean(origin && host && new URL(origin).host === host);
  } catch {
    return false;
  }
}

export async function guardApi(req: Request): Promise<Response | null> {
  if (req.method !== "GET" && !sameOrigin(req)) return Response.json({ error: "Érvénytelen kérés." }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "Lejárt a belépés, lépj be újra." }, { status: 401 });
  return null;
}
