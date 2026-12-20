"use client";
import type { MutationResult } from "@/lib/admin/shared";

/** Kérés az admin API felé; hiba esetén a szerver magyar üzenetével dob. 401-nél a belépő oldalra visz. */
export async function adminFetch(url: string, init: { method: string; json?: unknown; form?: FormData }): Promise<MutationResult> {
  const res = await fetch(url, {
    method: init.method,
    body: init.form ?? (init.json !== undefined ? JSON.stringify(init.json) : undefined),
    headers: init.form ? undefined : { "Content-Type": "application/json" },
  });
  const data = (await res.json().catch(() => ({}))) as Partial<MutationResult> & { error?: string };
  if (res.status === 401) {
    window.location.href = "/admin/belepes";
    throw new Error(data.error || "Lejárt a belépés.");
  }
  if (res.status === 413) throw new Error("A feltöltés túl nagy. Használj kisebb képet.");
  if (!res.ok || !data.ok) throw new Error(data.error || `Hiba történt (${res.status}).`);
  return data as MutationResult;
}

/** Sikeres mentés utáni üzenet. */
export function savedMessage(r: MutationResult, what = "Mentve") {
  return r.mode === "github"
    ? `${what}. A Vercel 1–2 perc alatt újraépíti az oldalt, utána látszik élesben.`
    : `${what} a helyi fájlokba (helyi mód, nincs commit).`;
}

/** Kép az adminban: a repóban lévő /images/... képeket az admin API szolgálja ki (a még ki nem élesedetteket is). */
export function adminSrc(src: string, uploads?: Map<string, { url: string }>): string {
  if (src.startsWith("upload:")) return uploads?.get(src.slice(7))?.url ?? "";
  if (src.startsWith("/images/")) return `/admin/api/raw/?p=${encodeURIComponent(src)}`;
  return src;
}

export type PreparedImage = { blob: Blob; url: string; width: number; height: number };

/**
 * Feltöltés előtti előkészítés a böngészőben: elforgatás az EXIF szerint, kicsinyítés (hosszabbik oldal ≤ max),
 * JPEG-be mentés. Közben a fotó metaadatai (pl. GPS-hely) is lekerülnek.
 */
export async function prepareImage(file: File, max = 1920): Promise<PreparedImage> {
  if (!file.type.startsWith("image/")) throw new Error("Ez nem képfájl.");
  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("A képet nem sikerült beolvasni."));
      img.src = URL.createObjectURL(file);
    });
  }
  const sw = source.width;
  const sh = source.height;
  const scale = Math.min(1, max / Math.max(sw, sh));
  const width = Math.round(sw * scale);
  const height = Math.round(sh * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("A böngésző nem tudja feldolgozni a képet.");
  ctx.fillStyle = "#ffffff"; // átlátszó PNG-nél fehér háttér
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  if ("close" in source) source.close();

  let quality = 0.85;
  let blob: Blob | null = null;
  for (let i = 0; i < 4; i++) {
    blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= 3.5 * 1024 * 1024) break;
    quality -= 0.15;
  }
  if (!blob) throw new Error("A képet nem sikerült tömöríteni.");
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export const newKey = () => Math.random().toString(36).slice(2, 10);
