"use client";
import { useId, useRef } from "react";

type Edit = { value: string; start: number; end: number };
type Kind = "heading" | "bullet" | "number";

const PREFIX = /^(#{2,3}|[-*•]|\d+[.)])\s+/;
const PREFIX_OF: Record<Kind, RegExp> = { heading: /^#{2,3}\s+/, bullet: /^[-*•]\s+/, number: /^\d+[.)]\s+/ };

/** A kijelölést tartalmazó teljes sorok határai. */
function lineRange(v: string, s: number, e: number) {
  const start = v.lastIndexOf("\n", s - 1) + 1;
  const endAt = e > s && v[e - 1] === "\n" ? e - 1 : e;
  const nl = v.indexOf("\n", endAt);
  return { start, end: nl === -1 ? v.length : nl };
}

/** Félkövér ki/be: **kijelölés** (a szélső szóközök kimaradnak belőle). */
function toggleBold(v: string, s: number, e: number): Edit {
  if (s === e) return { value: v.slice(0, s) + "****" + v.slice(e), start: s + 2, end: s + 2 };
  while (s < e && /\s/.test(v[s])) s++;
  while (e > s && /\s/.test(v[e - 1])) e--;
  const sel = v.slice(s, e);
  if (sel.startsWith("**") && sel.endsWith("**") && sel.length >= 4) {
    const inner = sel.slice(2, -2);
    return { value: v.slice(0, s) + inner + v.slice(e), start: s, end: s + inner.length };
  }
  if (v.slice(s - 2, s) === "**" && v.slice(e, e + 2) === "**") {
    return { value: v.slice(0, s - 2) + sel + v.slice(e + 2), start: s - 2, end: e - 2 };
  }
  return { value: `${v.slice(0, s)}**${sel}**${v.slice(e)}`, start: s + 2, end: e + 2 };
}

/** Sor eleji jelölés ki/be (alcím, felsorolás, számozás) a kijelölt sorokra. */
function toggleLines(v: string, s: number, e: number, kind: Kind): Edit {
  const r = lineRange(v, s, e);
  // Alcím egy sor közepéből: a kijelölt rész saját sorba kerül.
  if (kind === "heading" && s !== e && !v.slice(s, e).includes("\n") && (s > r.start || e < r.end)) {
    const before = v.slice(0, s).replace(/[ \t]+$/, "");
    const after = v.slice(e).replace(/^[ \t]+/, "");
    const head = `## ${v.slice(s, e).trim()}`;
    const pre = before && !before.endsWith("\n") ? "\n" : "";
    const post = after && !after.startsWith("\n") ? "\n" : "";
    const start = before.length + pre.length;
    return { value: before + pre + head + post + after, start, end: start + head.length };
  }
  const lines = v.slice(r.start, r.end).split("\n");
  const filled = lines.filter((l) => l.trim());
  const allHave = filled.length > 0 && filled.every((l) => PREFIX_OF[kind].test(l));
  let n = 0;
  const next = lines.map((l) => {
    if (!l.trim()) return l;
    const bare = l.replace(PREFIX, "");
    if (allHave) return bare;
    n++;
    return (kind === "heading" ? "## " : kind === "bullet" ? "- " : `${n}. `) + bare;
  });
  const block = next.join("\n");
  return { value: v.slice(0, r.start) + block + v.slice(r.end), start: r.start, end: r.start + block.length };
}

/**
 * Bekezdés szövegmezője formázó gombsorral. A gombok egyszerű jelölést írnak a szövegbe
 * (**félkövér**, ## alcím, - felsorolás, 1. számozott), az oldal ezt formázva jeleníti meg.
 */
export function RichTextarea({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const apply = (fn: (v: string, s: number, e: number) => Edit) => {
    const ta = ref.current;
    if (!ta) return;
    const r = fn(ta.value, ta.selectionStart, ta.selectionEnd);
    onChange(r.value);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(r.start, r.end);
    });
  };

  const buttons: { label: string; title: string; run: () => void; className?: string }[] = [
    { label: "Alcím", title: "A kijelölt szöveg alcím lesz (saját sorba kerül)", run: () => apply((v, s, e) => toggleLines(v, s, e, "heading")) },
    { label: "B", title: "Félkövér (Ctrl+B)", run: () => apply(toggleBold), className: "font-bold text-[15px]" },
    { label: "• Lista", title: "Felsorolás a kijelölt sorokból", run: () => apply((v, s, e) => toggleLines(v, s, e, "bullet")) },
    { label: "1. Lista", title: "Számozott lista a kijelölt sorokból", run: () => apply((v, s, e) => toggleLines(v, s, e, "number")) },
  ];

  return (
    <div className="flex flex-col gap-2">
      <div role="toolbar" aria-label="Formázás" aria-controls={id} className="flex flex-wrap gap-1.5">
        {buttons.map((b) => (
          <button
            key={b.label}
            type="button"
            title={b.title}
            aria-label={b.title}
            // mousedown-nál nem vesszük el a fókuszt, így a kijelölés megmarad
            onMouseDown={(e) => e.preventDefault()}
            onClick={b.run}
            className={`adm-btn adm-btn--sm min-w-11 normal-case ${b.className ?? ""}`}
          >
            {b.label}
          </button>
        ))}
      </div>
      <textarea
        id={id}
        ref={ref}
        aria-label={label}
        className="adm-input min-h-[140px] [field-sizing:content]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            apply(toggleBold);
          }
        }}
        placeholder="Bekezdés szövege… Az Enter új sort, az üres sor térközt ad."
      />
      <p className="m-0 text-[13px] leading-snug text-muted">
        Jelölés: <code>**félkövér**</code> · <code>## Alcím</code> · <code>- felsorolás</code> · <code>1. számozott</code>. Az Előnézet fülön látod formázva.
      </p>
    </div>
  );
}
