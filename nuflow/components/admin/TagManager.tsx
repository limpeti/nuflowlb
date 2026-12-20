"use client";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { SaveTagPayload } from "@/lib/admin/shared";
import { formatDate } from "@/lib/format";
import { normalize } from "@/lib/search";
import { slugify } from "@/lib/slug";
import type { Category, Tag } from "@/lib/types";
import { Sticker } from "../Sticker";
import { adminFetch, savedMessage } from "./client";
import { Field, StatusLine, useStatus } from "./ui";

type ArticleLite = { id: string; title: string; categoryId: string; tagIds: string[]; publishedAt: string };
type Form = { id?: string; name: string; slug: string; slugTouched: boolean; categoryId: string | null; articleIds: string[] };

export function TagManager({
  tags,
  categories,
  articles,
  mediaTags,
}: {
  tags: Tag[];
  categories: Category[];
  articles: ArticleLite[];
  mediaTags: string[][];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useStatus();
  const formRef = useRef<HTMLFormElement>(null);

  const articleCount = (id: string) => articles.filter((a) => a.tagIds.includes(id)).length;
  const mediaCount = (id: string) => mediaTags.filter((t) => t.includes(id)).length;

  const groups = useMemo(() => {
    const nq = normalize(q);
    const match = (t: Tag) => !nq || normalize(t.name).includes(nq) || t.slug.includes(nq);
    const list = [...categories.map((c) => ({ key: c.id, category: c as Category | null })), { key: "media", category: null }];
    return list.map((g) => ({
      ...g,
      tags: tags.filter((t) => (g.category ? t.categoryId === g.category.id : !t.categoryId || !categories.some((c) => c.id === t.categoryId))).filter(match).sort((a, b) => a.name.localeCompare(b.name, "hu")),
    }));
  }, [tags, categories, q]);

  const open = (f: Form) => {
    setForm(f);
    setStatus(null);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const openNew = () => open({ name: q.trim(), slug: slugify(q.trim()), slugTouched: false, categoryId: categories[0]?.id ?? null, articleIds: [] });
  const openEdit = (t: Tag) => open({ id: t.id, name: t.name, slug: t.slug, slugTouched: true, categoryId: t.categoryId, articleIds: articles.filter((a) => a.tagIds.includes(t.id)).map((a) => a.id) });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setStatus(null);
    try {
      const payload: SaveTagPayload = { id: form.id, name: form.name, slug: form.slug, categoryId: form.categoryId, articleIds: form.articleIds };
      const r = await adminFetch("/admin/api/tags/", { method: "POST", json: payload });
      setStatus({ kind: "ok", text: savedMessage(r, form.id ? "Tag mentve" : "Tag létrehozva"), link: r.commitUrl });
      setForm(null);
      router.refresh();
    } catch (err) {
      setStatus({ kind: "error", text: err instanceof Error ? err.message : "A mentés nem sikerült." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (t: Tag) => {
    const ac = articleCount(t.id);
    const mc = mediaCount(t.id);
    const usage = ac || mc ? `\n\nLekerül ${ac} cikkről és ${mc} médiaelemről.` : "";
    if (!window.confirm(`Biztosan törlöd a(z) #${t.name} taget?${usage}`)) return;
    setBusy(true);
    setStatus(null);
    try {
      const r = await adminFetch("/admin/api/tags/", { method: "DELETE", json: { id: t.id } });
      setStatus({ kind: "ok", text: savedMessage(r, "Tag törölve"), link: r.commitUrl });
      if (form?.id === t.id) setForm(null);
      router.refresh();
    } catch (err) {
      setStatus({ kind: "error", text: err instanceof Error ? err.message : "A törlés nem sikerült." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <label htmlFor="tag-q" className="sr-only">Tag keresése</label>
        <input id="tag-q" type="search" className="adm-input max-w-[360px] flex-1" placeholder="Tag keresése…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>+ Új tag</button>
      </div>

      <StatusLine status={status} />

      {form && (
        <TagForm
          ref={formRef}
          form={form}
          setForm={setForm}
          categories={categories}
          articles={articles}
          busy={busy}
          onSubmit={save}
          onCancel={() => setForm(null)}
          takenSlugs={tags.filter((t) => t.id !== form.id).map((t) => t.slug)}
        />
      )}

      {groups.map((g) => (
        <section key={g.key} aria-labelledby={`tg-${g.key}`}>
          <h2 id={`tg-${g.key}`} className="m-0 mb-1 flex items-center gap-3 border-b-[3px] border-text pb-2">
            {g.category ? <Sticker category={g.category} /> : <span className="label text-[13px]">Csak Média</span>}
            <span className="font-label text-[12px] text-muted">{g.tags.length} TAG</span>
          </h2>
          {!g.category && <p className="m-0 mt-2 text-[14px] text-muted">Kategória nélküli tagek: a Média-szűrőben látszanak, saját tag-oldaluk nincs.</p>}
          {g.tags.length === 0 ? (
            <p className="m-0 py-3 text-[15px] text-muted">{q ? "Nincs találat." : "Még nincs tag."}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {g.tags.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-2.5">
                  <span className="tag-chip">#{t.name}</span>
                  <span className="font-label text-[12px] text-muted">/{t.slug}</span>
                  <span className="font-label text-[12px] text-muted">{articleCount(t.id)} CIKK · {mediaCount(t.id)} MÉDIA</span>
                  <span className="ml-auto flex gap-2">
                    <button type="button" className="adm-btn adm-btn--sm" onClick={() => openEdit(t)} disabled={busy}>Szerkesztés</button>
                    <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => remove(t)} disabled={busy} aria-label={`#${t.name} törlése`}>Törlés</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function TagForm({
  ref,
  form,
  setForm,
  categories,
  articles,
  busy,
  onSubmit,
  onCancel,
  takenSlugs,
}: {
  ref: React.Ref<HTMLFormElement>;
  form: Form;
  setForm: (f: Form) => void;
  categories: Category[];
  articles: ArticleLite[];
  busy: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  takenSlugs: string[];
}) {
  const [aq, setAq] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  const slug = slugify(form.slug);
  const taken = Boolean(slug) && takenSlugs.includes(slug);
  const list = articles.filter((a) => (!onlySelected || form.articleIds.includes(a.id)) && normalize(a.title).includes(normalize(aq)));
  const toggle = (id: string) =>
    setForm({ ...form, articleIds: form.articleIds.includes(id) ? form.articleIds.filter((x) => x !== id) : [...form.articleIds, id] });
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";

  return (
    <form ref={ref} onSubmit={onSubmit} className="adm-panel scroll-mt-28 flex flex-col gap-5 border-t-[6px] border-t-[var(--accent)]" aria-label={form.id ? "Tag szerkesztése" : "Új tag"}>
      <h2 className="head m-0 text-[30px]">{form.id ? `#${form.name || "…"} szerkesztése` : "Új tag"}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Név">
          {(id) => (
            <input id={id} className="adm-input" required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.slugTouched ? form.slug : slugify(e.target.value) })} />
          )}
        </Field>
        <Field
          label="Slug"
          hint={taken ? <span className="font-bold text-[var(--danger)]">Foglalt slug.</span> : form.categoryId ? <>/hirek/tag/<b>{slug || "…"}</b>{form.id && " · ha módosítod, a régi tag-link megszűnik"}</> : "Média-tag: nincs saját oldala."}
        >
          {(id) => <input id={id} className="adm-input font-label text-[14px]" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value, slugTouched: true })} onBlur={() => setForm({ ...form, slug: slugify(form.slug) })} />}
        </Field>
        <Field label="Kategória" hint="A kategória-szűrőben e kategória alatt jelenik meg.">
          {(id) => (
            <select id={id} className="adm-input" value={form.categoryId ?? ""} onChange={(e) => setForm({ ...form, categoryId: e.target.value || null })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              <option value="">Csak Média (nincs tag-oldal)</option>
            </select>
          )}
        </Field>
      </div>

      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="adm-label mb-2">Cikkek ezzel a taggel ({form.articleIds.length})</legend>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="tf-aq" className="sr-only">Cikk keresése</label>
          <input id="tf-aq" type="search" className="adm-input max-w-[320px] flex-1" placeholder="Cikk keresése…" value={aq} onChange={(e) => setAq(e.target.value)} />
          <label className="flex min-h-11 items-center gap-2 text-[15px]">
            <input type="checkbox" className="adm-check" checked={onlySelected} onChange={(e) => setOnlySelected(e.target.checked)} />
            Csak a kijelöltek
          </label>
        </div>
        <ul className="m-0 max-h-[320px] list-none overflow-y-auto border-2 border-line bg-[var(--bg)] p-0">
          {list.map((a) => (
            <li key={a.id} className="border-b border-line last:border-b-0">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-surface">
                <input type="checkbox" className="adm-check" checked={form.articleIds.includes(a.id)} onChange={() => toggle(a.id)} />
                <span className="min-w-0 flex-1 text-[15px] leading-snug">{a.title}</span>
                <span className="hidden flex-none font-label text-[11px] text-muted sm:inline">{catName(a.categoryId).toUpperCase()} · {formatDate(a.publishedAt)}</span>
              </label>
            </li>
          ))}
          {list.length === 0 && <li className="px-3 py-3 text-[15px] text-muted">Nincs találat.</li>}
        </ul>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || !form.name.trim() || taken}>{busy ? "Mentés…" : "Mentés"}</button>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={onCancel} disabled={busy}>Mégse</button>
      </div>
    </form>
  );
}
