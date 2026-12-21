// Az admin kliens- és szerveroldalán közösen használt típusok és segédfüggvények (nincs bennük titok).
import type { Article, Block } from "../types";

/** A szerkesztőben a még fel nem töltött képek helyén ez áll: "upload:<kulcs>"; mentéskor a szerver cseréli valódi útvonalra. */
export const UPLOAD_PREFIX = "upload:";

export const DEFAULT_AUTHOR = "NuFlow szerkesztőség";

/** A szerkesztő űrlapjának állapota (a mentett Article JSON-hoz közeli forma). */
export type ArticleDraft = {
  slug: string;
  title: string;
  lead: string;
  coverImage: string;
  coverCaption: string;
  categoryId: string;
  tagIds: string[];
  author: string;
  publishedAt: string;
  featured: boolean;
  pinned: boolean;
  body: Block[];
  seo: { metaTitle: string; metaDescription: string };
};

/** A szerkesztőben felvett, még nem mentett tag. Az id "new:" kezdetű, a szerver mentéskor véglegesíti. */
export type PendingTag = { tempId: string; name: string; categoryId: string | null };
export const NEW_TAG_PREFIX = "new:";

export type SaveArticlePayload = { id?: string; article: ArticleDraft; newTags: PendingTag[] };
export type SaveTagPayload = { id?: string; name: string; slug: string; categoryId: string | null; articleIds?: string[] };
export type MediaPayload =
  | { action: "image"; title: string; alt: string; tags: string[]; width: number; height: number }
  | { action: "youtube"; video: string; title: string; tags: string[] }
  | { action: "update"; id: string; title: string; alt: string; tags: string[] }
  | { action: "delete"; id: string };

export type MutationResult = { ok: true; mode: "github" | "local"; commitUrl?: string; id?: string; slug?: string };

export function draftFromArticle(a: Article): ArticleDraft {
  return {
    slug: a.slug,
    title: a.title,
    lead: a.lead,
    coverImage: a.coverImage,
    coverCaption: a.coverCaption ?? "",
    categoryId: a.categoryId,
    tagIds: [...a.tagIds],
    author: a.author || DEFAULT_AUTHOR,
    publishedAt: a.publishedAt,
    featured: Boolean(a.featured),
    pinned: Boolean(a.pinned),
    body: a.body,
    seo: { metaTitle: a.seo?.metaTitle ?? "", metaDescription: a.seo?.metaDescription ?? "" },
  };
}

/** YouTube-link vagy azonosító → 11 karakteres videóazonosító (vagy null). */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      id = u.searchParams.get("v");
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/);
      if (!id && m) id = m[1];
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** Dátum ISO 8601 formában, a magyar időzóna eltolásával: 2026-12-20T10:00:00+01:00 */
export function budapestIso(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Budapest",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23", timeZoneName: "longOffset",
  }).formatToParts(date);
  const p = (t: string) => parts.find((x) => x.type === t)?.value ?? "00";
  const off = p("timeZoneName").replace("GMT", "") || "+00:00";
  return `${p("year")}-${p("month")}-${p("day")}T${p("hour")}:${p("minute")}:${p("second")}${off}`;
}

/** ISO → "2026-12-20T10:00" a datetime-local mezőhöz (budapesti idő szerint). */
export function isoToLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return budapestIso(d).slice(0, 16);
}

/** datetime-local érték (budapesti időként értelmezve) → ISO eltolással. */
export function localInputToIso(value: string): string {
  if (!value) return budapestIso();
  // Először UTC-nek vesszük, majd az adott pillanatra érvényes budapesti eltolással korrigálunk (téli/nyári idő).
  const asUtc = new Date(`${value}:00Z`);
  if (Number.isNaN(asUtc.getTime())) return budapestIso();
  const off = budapestIso(asUtc).slice(19); // pl. "+01:00"
  const sign = off.startsWith("-") ? -1 : 1;
  const [h, m] = off.slice(1).split(":").map(Number);
  const real = new Date(asUtc.getTime() - sign * (h * 60 + m) * 60000);
  return budapestIso(real);
}
