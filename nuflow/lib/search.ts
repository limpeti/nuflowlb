// Keresés: build közben egy kis JSON-index készül (/search-index.json), a böngésző ebben keres.
// Szerver nem kell hozzá, így statikus exportban és Vercelen is működik.

export type SearchDoc = {
  slug: string;
  title: string;
  lead: string;
  coverImage: string;
  publishedAt: string;
  readingTime?: number;
  category: { id: string; name: string; slug: string; color: string; order: number };
  tags: { id: string; name: string }[];
  /** kereséshez előkészített, ékezet nélküli, kisbetűs szöveg */
  hay: string;
  hayTitle: string;
};

/** "Adidasos KORSZAK" → "adidasos korszak" (ékezetek nélkül, hogy az "o" az "ő"-t is megtalálja) */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Minden keresett szónak szerepelnie kell; a címben talált szó többet ér. */
export function searchDocs(docs: SearchDoc[], query: string): SearchDoc[] {
  const words = normalize(query).split(" ").filter((w) => w.length > 1);
  if (!words.length) return [];
  return docs
    .map((d) => ({ d, ok: words.every((w) => d.hay.includes(w)), score: words.reduce((n, w) => n + (d.hayTitle.includes(w) ? 3 : 1), 0) }))
    .filter((x) => x.ok)
    .sort((a, b) => b.score - a.score || b.d.publishedAt.localeCompare(a.d.publishedAt))
    .map((x) => x.d);
}
