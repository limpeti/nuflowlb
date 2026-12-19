const MONTHS = ["JAN.", "FEBR.", "MÁRC.", "ÁPR.", "MÁJ.", "JÚN.", "JÚL.", "AUG.", "SZEPT.", "OKT.", "NOV.", "DEC."];

/** "2026-12-18T09:00:00+01:00" → "2026. DEC. 18." (időzónától független, a dátumrészt olvassa) */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${y}. ${MONTHS[m - 1]} ${d}.`;
}
