// Slug-generálás magyar ékezetekkel. Az admin felület is ezt használja majd
// (automatikus javaslat a címből, kézzel felülírható).

const MAP: Record<string, string> = {
  á: "a", é: "e", í: "i", ó: "o", ö: "o", ő: "o", ú: "u", ü: "u", ű: "u",
  Á: "a", É: "e", Í: "i", Ó: "o", Ö: "o", Ő: "o", Ú: "u", Ü: "u", Ű: "u",
};

/** "Fred Durst új lemezt jelentett be!" → "fred-durst-uj-lemezt-jelentett-be" */
export function slugify(input: string): string {
  return input
    .replace(/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/g, (ch) => MAP[ch] ?? ch)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // egyéb ékezetek (pl. idegen nevek)
    .toLowerCase()
    .replace(/&/g, " es ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/** Egyedi slug: ha már foglalt, -2, -3 … utótagot kap. */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const root = slugify(base) || "cikk";
  if (!used.has(root)) return root;
  let n = 2;
  while (used.has(`${root}-${n}`)) n++;
  return `${root}-${n}`;
}
