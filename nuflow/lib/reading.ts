import { richToPlain } from "./richtext";
import type { Block } from "./types";

/** Olvasási idő percben (200 szó/perc), a cikk törzséből. A build és az admin előnézet is ezt használja. */
export function estimateReadingTime(body: Block[]): number {
  const words = body
    .map((b) => ("text" in b ? richToPlain(b.text) : "items" in b ? b.items.join(" ") : ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
