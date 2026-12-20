import "server-only";
import { requireAdminPage } from "./auth";
import { getStore, type Snapshot } from "./store";

/** Admin oldalak adatforrása: belépés-ellenőrzés + a repó friss állapota. Hibánál üzenetet ad vissza. */
export async function loadAdminData(): Promise<{ ok: true; snap: Snapshot } | { ok: false; error: string }> {
  await requireAdminPage();
  try {
    return { ok: true, snap: await getStore().snapshot() };
  } catch (e) {
    console.error("[admin]", e);
    return { ok: false, error: e instanceof Error ? e.message : "Nem sikerült beolvasni a tartalmat." };
  }
}

export function storeMode(): "github" | "local" | "none" {
  try {
    return getStore().mode;
  } catch {
    return "none";
  }
}
