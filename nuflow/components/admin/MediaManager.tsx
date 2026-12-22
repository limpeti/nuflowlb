"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseYouTubeId, youTubeThumb, type MediaPayload } from "@/lib/admin/shared";
import type { Category, MediaItem, Tag } from "@/lib/types";
import { adminFetch, adminSrc, prepareImage, savedMessage, type PreparedImage } from "./client";
import { TagPicker } from "./TagPicker";
import { Field, FileButton, StatusLine, useStatus, type Status } from "./ui";

/** Média galéria kezelése: új kép vagy YouTube-videó, meglévők szerkesztése és törlése. */
export function MediaManager({ items, tags, categories }: { items: MediaItem[]; tags: Tag[]; categories: Category[] }) {
  const router = useRouter();
  const [status, setStatus] = useStatus();
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const name = (id: string) => tags.find((t) => t.id === id)?.name ?? id;

  const send = async (payload: MediaPayload, file?: Blob, okText = "Mentve") => {
    setBusy(true);
    setStatus(null);
    try {
      const form = new FormData();
      form.append("data", JSON.stringify(payload));
      if (file) form.append("file:image", file, file.type === "image/webp" ? "image.webp" : file.type === "image/png" ? "image.png" : "image.jpg");
      const r = await adminFetch("/admin/api/media/", { method: "POST", form });
      setStatus({ kind: "ok", text: savedMessage(r, okText), link: r.commitUrl });
      router.refresh();
      return true;
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof Error ? e.message : "A mentés nem sikerült." });
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <NewMedia tags={tags} categories={categories} busy={busy} send={send} setStatus={setStatus} />
      <StatusLine status={status} />

      <section aria-labelledby="media-list">
        <h2 id="media-list" className="head m-0 mb-4 border-b-[3px] border-text pb-1.5 text-[28px]">A galéria elemei <span className="font-label text-[13px] text-muted">({items.length})</span></h2>
        <ul className="m-0 grid list-none gap-[var(--gap)] p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((m) =>
            editing === m.id ? (
              <EditMedia key={m.id} item={m} tags={tags} categories={categories} busy={busy} onCancel={() => setEditing(null)} onSave={async (p) => { if (await send(p)) setEditing(null); }} />
            ) : (
              <li key={m.id} className="flex flex-col bg-surface">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={adminSrc(m.thumbnail)} alt="" loading="lazy" className="adm-thumb aspect-[4/3] w-full" />
                  <span className="absolute left-3 top-3 -rotate-2 bg-[#ededed] px-2 py-0.5 font-label text-[11px] font-bold text-ink">{m.type === "youtube" ? "▶ VIDEÓ" : "FOTÓ"}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <span className="head text-[20px] leading-[1.05]">{m.title}</span>
                  <span className="font-label text-[11px] uppercase text-muted">{m.tags.map((t) => `#${name(t)}`).join("  ") || "nincs tag"}</span>
                  <div className="mt-auto flex gap-2 pt-1">
                    <button type="button" className="adm-btn adm-btn--sm" onClick={() => setEditing(m.id)} disabled={busy}>Szerkesztés</button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--sm adm-btn--danger"
                      disabled={busy}
                      aria-label={`${m.title} törlése`}
                      onClick={() => window.confirm(`Biztosan törlöd a galériából?\n\n„${m.title}”\n\nA képfájl is törlődik, ha máshol nincs használva.`) && send({ action: "delete", id: m.id }, undefined, "Törölve")}
                    >
                      Törlés
                    </button>
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      </section>
    </div>
  );
}

function NewMedia({
  tags, categories, busy, send, setStatus,
}: {
  tags: Tag[]; categories: Category[]; busy: boolean;
  send: (p: MediaPayload, file?: Blob, okText?: string) => Promise<boolean>;
  setStatus: (s: Status) => void;
}) {
  const [kind, setKind] = useState<"image" | "youtube">("image");
  const [img, setImg] = useState<PreparedImage | null>(null);
  const [video, setVideo] = useState("");
  const [title, setTitle] = useState("");
  const [alt, setAlt] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const vid = parseYouTubeId(video);

  const reset = () => {
    setImg(null); setVideo(""); setTitle(""); setAlt(""); setSel([]);
  };
  const pick = async (f: File) => {
    try {
      setImg(await prepareImage(f, 2000));
      if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof Error ? e.message : "A kép feldolgozása nem sikerült." });
    }
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      kind === "image"
        ? img && (await send({ action: "image", title, alt, tags: sel, width: img.width, height: img.height }, img.blob, "Kép feltöltve"))
        : await send({ action: "youtube", video, title, tags: sel }, undefined, "Videó hozzáadva");
    if (ok) reset();
  };
  const ready = title.trim() && (kind === "image" ? Boolean(img) : Boolean(vid));
  const preview = kind === "image" ? img?.url : vid ? youTubeThumb(vid) : "";

  return (
    <form onSubmit={submit} className="adm-panel flex flex-col gap-5 border-t-[6px] border-t-[var(--accent)]" aria-label="Új médiaelem">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="head m-0 mr-3 text-[28px]">Új elem</h2>
        <div role="radiogroup" aria-label="Típus" className="flex gap-2">
          {(["image", "youtube"] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={`adm-btn adm-btn--sm ${kind === k ? "adm-btn--primary" : ""}`}>
              {k === "image" ? "Kép" : "YouTube-videó"}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex flex-col gap-2">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="adm-thumb max-h-[320px] w-full object-contain" style={kind === "image" && img ? { aspectRatio: `${img.width} / ${img.height}` } : { aspectRatio: "16 / 9" }} />
          ) : (
            <div className="grid aspect-[4/3] w-full place-items-center border-2 border-dashed border-line font-label text-[12px] text-muted">{kind === "image" ? "NINCS KÉP" : "YOUTUBE"}</div>
          )}
          {kind === "image" ? (
            <>
              <FileButton label={img ? "Másik kép" : "Kép kiválasztása"} onFile={pick} disabled={busy} />
              {img && <span className="font-label text-[11px] text-muted">{img.width} × {img.height} PX · {Math.round(img.blob.size / 1024)} KB{img.original ? " · EREDETI, TÖMÖRÍTÉS NÉLKÜL" : ""}</span>}
            </>
          ) : (
            <Field label="YouTube-link" hint={video && !vid ? <span className="font-bold text-[var(--danger)]">Ebből nem ismerhető fel a videó.</span> : undefined}>
              {(id) => <input id={id} className="adm-input" value={video} onChange={(e) => setVideo(e.target.value)} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" />}
            </Field>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Field label="Cím">{(id) => <input id={id} className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          {kind === "image" && (
            <Field label="Alt tag" hint="Mit ábrázol a kép? Üresen a cím lesz.">{(id) => <input id={id} className="adm-input" value={alt} onChange={(e) => setAlt(e.target.value)} />}</Field>
          )}
          <div className="flex flex-col gap-1.5">
            <span className="adm-label">Tagek</span>
            <TagPicker tags={tags} selected={sel} categories={categories} onChange={setSel} allowCreate={false} />
            <p className="m-0 text-[13px] text-muted">Új taget a Tagek oldalon tudsz felvenni.</p>
          </div>
          <div>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || !ready}>{busy ? "Mentés…" : kind === "image" ? "Feltöltés" : "Hozzáadás"}</button>
          </div>
        </div>
      </div>
    </form>
  );
}

function EditMedia({
  item, tags, categories, busy, onCancel, onSave,
}: {
  item: MediaItem; tags: Tag[]; categories: Category[]; busy: boolean;
  onCancel: () => void; onSave: (p: MediaPayload) => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [alt, setAlt] = useState(item.alt);
  const [sel, setSel] = useState(item.tags);
  return (
    <li className="adm-panel flex flex-col gap-3 border-t-[6px] border-t-[var(--accent)] sm:col-span-2">
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ action: "update", id: item.id, title, alt, tags: sel });
        }}
      >
        <div className="flex gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={adminSrc(item.thumbnail)} alt="" className="adm-thumb aspect-[4/3] w-[120px] flex-none" />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Field label="Cím">{(id) => <input id={id} className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />}</Field>
            {item.type === "image" && <Field label="Alt tag">{(id) => <input id={id} className="adm-input" value={alt} onChange={(e) => setAlt(e.target.value)} />}</Field>}
          </div>
        </div>
        <span className="adm-label">Tagek</span>
        <TagPicker tags={tags} selected={sel} categories={categories} onChange={setSel} allowCreate={false} />
        <div className="flex gap-2">
          <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm" disabled={busy || !title.trim()}>{busy ? "Mentés…" : "Mentés"}</button>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onCancel} disabled={busy}>Mégse</button>
        </div>
      </form>
    </li>
  );
}
