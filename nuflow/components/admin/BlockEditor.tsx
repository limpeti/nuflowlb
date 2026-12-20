"use client";
import { useState } from "react";
import { parseYouTubeId, UPLOAD_PREFIX } from "@/lib/admin/shared";
import type { Block } from "@/lib/types";
import { adminSrc, type PreparedImage } from "./client";
import { Field, FileButton } from "./ui";

export type BlockItem = { key: string; block: Block };
type BlockType = Block["type"];

const TYPES: { type: BlockType; label: string }[] = [
  { type: "paragraph", label: "Bekezdés" },
  { type: "heading", label: "Alcím" },
  { type: "list", label: "Lista" },
  { type: "quote", label: "Idézet" },
  { type: "image", label: "Kép" },
  { type: "youtube", label: "YouTube" },
];
const labelOf = (t: BlockType) => TYPES.find((x) => x.type === t)?.label ?? t;

export function emptyBlock(type: BlockType): Block {
  switch (type) {
    case "paragraph": return { type, text: "" };
    case "heading": return { type, text: "" };
    case "list": return { type, items: [] };
    case "quote": return { type, text: "" };
    case "image": return { type, src: "", alt: "" };
    case "youtube": return { type, videoId: "" };
  }
}

/** A cikk törzsének blokkszerkesztője: blokkok felvétele bárhová, mozgatás, törlés. */
export function BlockEditor({
  items,
  onChange,
  uploads,
  onImage,
  newKey,
}: {
  items: BlockItem[];
  onChange: (items: BlockItem[]) => void;
  uploads: Map<string, PreparedImage>;
  onImage: (file: File) => Promise<string | null>;
  newKey: () => string;
}) {
  const insert = (at: number, type: BlockType) => {
    const next = [...items];
    next.splice(at, 0, { key: newKey(), block: emptyBlock(type) });
    onChange(next);
  };
  const update = (key: string, block: Block) => onChange(items.map((i) => (i.key === key ? { ...i, block } : i)));
  const move = (idx: number, d: number) => {
    const next = [...items];
    const [x] = next.splice(idx, 1);
    next.splice(idx + d, 0, x);
    onChange(next);
  };
  const remove = (idx: number) => {
    const b = items[idx].block;
    const filled = "text" in b ? b.text : "items" in b ? b.items.length : "src" in b ? b.src : b.videoId;
    if (filled && !window.confirm(`Biztosan törlöd ezt a blokkot (${labelOf(b.type)})?`)) return;
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex flex-col">
      {items.map((it, idx) => (
        <div key={it.key}>
          <InsertBar onAdd={(t) => insert(idx, t)} compact />
          <section className="adm-panel flex flex-col gap-3 border-l-[6px] border-l-[var(--line)] focus-within:border-l-[var(--accent)]" aria-label={`${idx + 1}. blokk: ${labelOf(it.block.type)}`}>
            <div className="flex items-center gap-2">
              <span className="font-label text-[12px] font-bold text-muted">{String(idx + 1).padStart(2, "0")} · {labelOf(it.block.type).toUpperCase()}</span>
              <div className="ml-auto flex gap-1.5">
                <button type="button" className="adm-icon-btn" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Blokk feljebb">↑</button>
                <button type="button" className="adm-icon-btn" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} aria-label="Blokk lejjebb">↓</button>
                <button type="button" className="adm-icon-btn text-[var(--danger)]" onClick={() => remove(idx)} aria-label="Blokk törlése">✕</button>
              </div>
            </div>
            <BlockFields block={it.block} onChange={(b) => update(it.key, b)} uploads={uploads} onImage={onImage} />
          </section>
        </div>
      ))}
      <InsertBar onAdd={(t) => insert(items.length, t)} />
    </div>
  );
}

/** Új blokk beszúrása. Két blokk között összecsukva („+”), a lista végén mindig nyitva. */
function InsertBar({ onAdd, compact }: { onAdd: (t: BlockType) => void; compact?: boolean }) {
  const [open, setOpen] = useState(!compact);
  if (!open) {
    return (
      <div className="flex justify-center py-1.5">
        <button type="button" onClick={() => setOpen(true)} className="adm-btn adm-btn--ghost adm-btn--sm text-muted" aria-label="Blokk beszúrása ide">+ ide</button>
      </div>
    );
  }
  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? "py-2.5" : "pt-4"}`} role="group" aria-label="Új blokk">
      <span className="adm-label mr-1">+ Blokk:</span>
      {TYPES.map((t) => (
        <button
          key={t.type}
          type="button"
          className="adm-btn adm-btn--sm"
          onClick={() => {
            onAdd(t.type);
            if (compact) setOpen(false);
          }}
        >
          {t.label}
        </button>
      ))}
      {compact && <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setOpen(false)}>Mégse</button>}
    </div>
  );
}

function BlockFields({
  block: b,
  onChange,
  uploads,
  onImage,
}: {
  block: Block;
  onChange: (b: Block) => void;
  uploads: Map<string, PreparedImage>;
  onImage: (file: File) => Promise<string | null>;
}) {
  switch (b.type) {
    case "paragraph":
      return (
        <textarea aria-label="Bekezdés szövege" className="adm-input min-h-[120px] [field-sizing:content]" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} placeholder="Bekezdés szövege…" />
      );
    case "heading":
      return <input aria-label="Alcím" className="adm-input adm-input--title text-[24px]" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} placeholder="Alcím" />;
    case "list":
      return (
        <div className="flex flex-col gap-2">
          <Field label="Elemek (soronként egy)">
            {(id) => (
              <textarea
                id={id}
                className="adm-input min-h-[110px] [field-sizing:content]"
                value={b.items.join("\n")}
                onChange={(e) => onChange({ ...b, items: e.target.value.split("\n") })}
                placeholder={"Első elem\nMásodik elem"}
              />
            )}
          </Field>
          <label className="flex min-h-11 items-center gap-2.5 text-[15px]">
            <input type="checkbox" className="adm-check" checked={Boolean(b.ordered)} onChange={(e) => onChange({ ...b, ordered: e.target.checked })} />
            Számozott lista (01, 02 …)
          </label>
        </div>
      );
    case "quote":
      return (
        <div className="flex flex-col gap-3">
          <textarea aria-label="Idézet szövege" className="adm-input adm-input--title min-h-[90px] text-[24px] [field-sizing:content]" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} placeholder="Idézet" />
          <Field label="Forrás (opcionális)">{(id) => <input id={id} className="adm-input" value={b.cite ?? ""} onChange={(e) => onChange({ ...b, cite: e.target.value })} placeholder="pl. Fred Durst, 2000" />}</Field>
        </div>
      );
    case "image": {
      const src = adminSrc(b.src, uploads);
      return (
        <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="adm-thumb aspect-[3/2] w-full" />
            ) : (
              <div className="grid aspect-[3/2] w-full place-items-center border-2 border-dashed border-line font-label text-[12px] text-muted">NINCS KÉP</div>
            )}
            <FileButton label={b.src ? "Kép cseréje" : "Kép kiválasztása"} onFile={async (f) => { const key = await onImage(f); if (key) onChange({ ...b, src: UPLOAD_PREFIX + key }); }} />
          </div>
          <div className="flex flex-col gap-3">
            <Field label="Alternatív szöveg (kötelező)" hint="Mit ábrázol a kép? A látássérültek és a keresők is ezt olvassák.">
              {(id) => <input id={id} className="adm-input" value={b.alt} onChange={(e) => onChange({ ...b, alt: e.target.value })} />}
            </Field>
            <Field label="Képaláírás (opcionális)">{(id) => <input id={id} className="adm-input" value={b.caption ?? ""} onChange={(e) => onChange({ ...b, caption: e.target.value })} placeholder="Fotó: …" />}</Field>
          </div>
        </div>
      );
    }
    case "youtube": {
      const vid = parseYouTubeId(b.videoId);
      return (
        <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
          {vid ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`} alt="" className="adm-thumb aspect-video w-full" />
          ) : (
            <div className="grid aspect-video w-full place-items-center border-2 border-dashed border-line font-label text-[12px] text-muted">YOUTUBE</div>
          )}
          <div className="flex flex-col gap-3">
            <Field
              label="YouTube-link vagy videóazonosító"
              hint={b.videoId && !vid ? <span className="font-bold text-[var(--danger)]">Ebből nem ismerhető fel a videó.</span> : vid ? `Azonosító: ${vid}` : "pl. https://www.youtube.com/watch?v=…"}
            >
              {(id) => <input id={id} className="adm-input" value={b.videoId} onChange={(e) => onChange({ ...b, videoId: e.target.value.trim() })} inputMode="url" />}
            </Field>
            <Field label="Cím / képaláírás (opcionális)">{(id) => <input id={id} className="adm-input" value={b.title ?? ""} onChange={(e) => onChange({ ...b, title: e.target.value })} />}</Field>
          </div>
        </div>
      );
    }
  }
}
