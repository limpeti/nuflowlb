import "server-only";

/**
 * Admin beállítások környezeti változókból (Vercel → Settings → Environment Variables, helyben .env.local).
 * GITHUB_TOKEN nélkül, `npm run dev` alatt a mentés a helyi fájlokba történik (helyi mód) – így élesítés nélkül is kipróbálható.
 */
export function adminConfig() {
  const repo = process.env.GITHUB_REPO?.trim() || "";
  const [owner, name] = repo.split("/");
  const token = process.env.GITHUB_TOKEN?.trim() || "";
  return {
    password: process.env.ADMIN_PASSWORD || "",
    secret: process.env.SESSION_SECRET || "",
    github: token && owner && name
      ? {
          token,
          owner,
          name,
          branch: process.env.GITHUB_BRANCH?.trim() || "main",
          // A Next-projekt mappája a repón belül (itt: "nuflow"). Ha a projekt a repó gyökerében van, legyen üres.
          dir: (process.env.GITHUB_DIR ?? "nuflow").trim().replace(/^\/+|\/+$/g, ""),
        }
      : null,
    localAllowed: process.env.NODE_ENV !== "production",
  };
}

/** Ami hiányzik a működéshez – az admin ezt kiírja, hogy azonnal látszódjon a beállítási hiba. */
export function configProblems(): string[] {
  const c = adminConfig();
  const out: string[] = [];
  if (!c.password) out.push("ADMIN_PASSWORD nincs beállítva.");
  if (c.secret.length < 32) out.push("SESSION_SECRET hiányzik vagy rövidebb 32 karakternél.");
  if (!c.github && !c.localAllowed) out.push("GITHUB_TOKEN vagy GITHUB_REPO nincs beállítva.");
  return out;
}
