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

export type PreparedImage = { blob: Blob; url: string; width: number; height: number; /** változatlanul, újratömörítés nélkül megy fel */ original?: boolean };

/** Ekkora, már optimalizált képet változatlanul feltöltünk (a mentés össz-kéréshatára miatt nem több). */
const KEEP_MAX_BYTES = 1.5 * 1024 * 1024;

/**
 * Van-e a fájlban metaadat (EXIF/XMP: GPS-hely, gép, elforgatás). JPEG: APP1/APP13 szegmens; WebP: EXIF/XMP chunk;
 * PNG: eXIf chunk vagy XMP/EXIF-et hordozó szöveges chunk (az ártalmatlan szöveg, pl. "Software", nem számít).
 * Ha nem tudjuk biztosan megállapítani, "van"-t mondunk (akkor újrakódolunk).
 */
function hasMetadata(b: Uint8Array, type: string): boolean {
  if (type === "image/jpeg") {
    if (b[0] !== 0xff || b[1] !== 0xd8) return true;
    let i = 2;
    while (i + 4 <= b.length) {
      if (b[i] !== 0xff) return true;
      const m = b[i + 1];
      if (m === 0xda || m === 0xd9) return false; // a képadat eleje: addig nem volt metaadat
      if (m === 0xe1 || m === 0xed) return true; // EXIF/XMP, Photoshop/IPTC
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
    return true;
  }
  if (type === "image/webp") {
    const tag = (o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
    if (b.length < 12 || tag(0) !== "RIFF" || tag(8) !== "WEBP") return true;
    let i = 12;
    while (i + 8 <= b.length) {
      const id = tag(i);
      if (id === "EXIF" || id === "XMP ") return true;
      const size = b[i + 4] | (b[i + 5] << 8) | (b[i + 6] << 16) | (b[i + 7] << 24);
      i += 8 + size + (size & 1);
    }
    return false;
  }
  if (type === "image/png") {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (b.length < 8 || sig.some((v, k) => b[k] !== v)) return true;
    let i = 8;
    while (i + 12 <= b.length) {
      const len = ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
      const id = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
      if (id === "eXIf") return true;
      if (id === "tEXt" || id === "iTXt" || id === "zTXt") {
        let end = i + 8;
        while (end < i + 8 + len && b[end] !== 0) end++;
        const key = String.fromCharCode(...b.subarray(i + 8, end));
        if (/xmp|exif|app1/i.test(key)) return true;
      }
      if (id === "IEND") return false;
      i += 12 + len;
    }
    return true;
  }
  return true;
}

/**
 * Feltöltés előtti előkészítés a böngészőben.
 * - Ha a kép már optimalizált (WebP, JPEG vagy PNG, belefér a méretbe, legfeljebb 1,5 MB, nincs benne metaadat): változatlanul megy fel
 *   (a felhasználó előre tömörít, jellemzően WebP-be; az újratömörítés rontaná vagy növelné).
 * - Egyébként: elforgatás az EXIF szerint, kicsinyítés (hosszabbik oldal ≤ max), JPEG-be mentés; a metaadatok (pl. GPS-hely) lekerülnek.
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

  if (["image/webp", "image/jpeg", "image/png"].includes(file.type) && file.size <= KEEP_MAX_BYTES && Math.max(sw, sh) <= max) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasMetadata(bytes, file.type)) {
      if ("close" in source) source.close();
      return { blob: file, url: URL.createObjectURL(file), width: sw, height: sh, original: true };
    }
  }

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
