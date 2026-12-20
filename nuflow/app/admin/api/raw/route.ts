import { guardApi } from "@/lib/admin/auth";
import { getStore } from "@/lib/admin/store";

const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };

/**
 * Kép kiszolgálása közvetlenül a repóból (?p=/images/...). Az admin ezzel mutatja a frissen feltöltött képeket is,
 * amelyek a Vercel újraépítéséig még nincsenek kint az éles oldalon.
 */
export async function GET(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  const p = new URL(req.url).searchParams.get("p") ?? "";
  if (!/^\/images\/[A-Za-z0-9/_.-]+$/.test(p) || p.includes("..")) return new Response("Bad path", { status: 400 });
  const ext = p.split(".").pop()?.toLowerCase() ?? "";
  if (!TYPES[ext]) return new Response("Bad type", { status: 400 });
  try {
    const bytes = await getStore().raw(`public${p}`);
    if (!bytes) return new Response("Not found", { status: 404 });
    return new Response(bytes as BodyInit, {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "private, max-age=600",
        "X-Content-Type-Options": "nosniff",
        ...(ext === "svg" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } : {}),
      },
    });
  } catch {
    return new Response("Error", { status: 500 });
  }
}
