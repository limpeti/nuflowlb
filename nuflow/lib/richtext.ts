// Bekezdésblokkon belüli egyszerű formázás. Az admin gombsora ezt a jelölést írja a szövegbe:
//   ## Alcím            → alcím (saját sorban)
//   - elem / * elem     → felsorolás
//   1. elem             → számozott lista
//   **szöveg**          → félkövér
// A sortörések és az üres sorok megmaradnak.

export type RichNode =
  | { kind: "text"; text: string } // több sor is lehet benne, üres sorokkal együtt
  | { kind: "heading"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] };

const HEADING = /^#{2,3}\s+(.+)$/;
const BULLET = /^\s*[-*•]\s+(.+)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.+)$/;

export function parseRich(input: string): RichNode[] {
  const nodes: RichNode[] = [];
  let text: string[] = [];
  const flush = () => {
    // a szövegcsoport elejéről és végéről levágjuk az üres sorokat, a közbülsők megmaradnak
    while (text.length && !text[0].trim()) text.shift();
    while (text.length && !text[text.length - 1].trim()) text.pop();
    if (text.length) nodes.push({ kind: "text", text: text.join("\n") });
    text = [];
  };
  for (const raw of input.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.replace(/\s+$/, "");
    const h = line.match(HEADING);
    const b = line.match(BULLET);
    const n = line.match(NUMBERED);
    if (h) {
      flush();
      nodes.push({ kind: "heading", text: h[1].trim() });
    } else if (b || n) {
      flush();
      const ordered = Boolean(n);
      const item = (b ?? n)![1].trim();
      const last = nodes[nodes.length - 1];
      if (last?.kind === "list" && last.ordered === ordered) last.items.push(item);
      else nodes.push({ kind: "list", ordered, items: [item] });
    } else {
      text.push(line);
    }
  }
  flush();
  return nodes;
}

/** Inline félkövér: "a **b** c" → ["a ", {bold:"b"}, " c"] */
export function splitBold(s: string): (string | { bold: string })[] {
  const out: (string | { bold: string })[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push({ bold: m[1] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Jelölés nélküli sima szöveg (keresőindex, olvasási idő). */
export function richToPlain(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^\s*(#{2,3}|[-*•]|\d+[.)])\s+/gm, "");
}
