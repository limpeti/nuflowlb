"use client";
import { useEffect, useState } from "react";
import { STORAGE_KEY, TWEAKS, applyTweaks, defaultTweaks, type TweakValues } from "@/lib/tweaks-config";
import { CloseIcon } from "./Icons";

/** Lebegő Tweaks gomb + oldalról becsúszó panel. A beállítások localStorage-ben maradnak. */
export function TweaksPanel() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<TweakValues>(defaultTweaks);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved && typeof saved === "object") setValues({ ...defaultTweaks(), ...saved });
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const set = (key: string, v: string | number | boolean) => {
    const next = { ...values, [key]: v };
    setValues(next);
    applyTweaks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };
  const reset = () => {
    const d = defaultTweaks();
    setValues(d);
    applyTweaks(d);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  const label = "font-label text-xs font-bold uppercase tracking-[.06em] text-muted";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="tweaks-panel"
        className="fixed bottom-5 right-5 z-[80] min-h-[52px] -rotate-2 border-[3px] border-ink bg-accent px-5 font-label text-sm font-bold tracking-[.08em] text-ink"
        style={{ boxShadow: "5px 5px 0 var(--ink)" }}
      >
        ⚙ TWEAKS
      </button>
      <aside
        id="tweaks-panel"
        aria-label="Tweaks – megjelenés beállításai"
        aria-hidden={!open}
        inert={!open}
        className="fixed inset-y-0 right-0 z-[90] w-[min(380px,100vw)] overflow-y-auto border-l-[3px] border-accent bg-surface px-[22px] pb-8 pt-5 text-text transition-transform duration-300"
        style={{ transform: open ? "translateX(0)" : "translateX(105%)" }}
      >
        <div className="flex items-center justify-between border-b-[3px] border-text pb-2">
          <h2 className="head m-0 text-[34px]">Tweaks</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Tweaks panel bezárása" className="grid h-11 w-11 place-items-center border-2 border-line">
            <CloseIcon size={18} />
          </button>
        </div>
        {TWEAKS.map((t) => {
          const v = values[t.key];
          return (
            <div key={t.key} className="flex flex-col gap-2.5 border-b border-line py-4">
              <span className={label} id={`tw-${t.key}`}>{t.label}</span>
              {t.type === "swatch" && (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby={`tw-${t.key}`}>
                  {t.options.map((o) => (
                    <button key={o} type="button" onClick={() => set(t.key, o)} aria-label={`${t.label}: ${o}`} aria-pressed={v === o} className="h-11 w-11 border-[3px]" style={{ background: o, borderColor: v === o ? "var(--text)" : "transparent" }} />
                  ))}
                  <input type="color" aria-label={`Egyedi szín: ${t.label}`} value={String(v)} onChange={(e) => set(t.key, e.target.value)} className="h-11 w-11 border-2 border-line bg-transparent p-0" />
                </div>
              )}
              {t.type === "color" && (
                <label className="flex items-center gap-3 font-label text-[13px]">
                  <input type="color" value={String(v)} onChange={(e) => set(t.key, e.target.value)} className="h-11 w-11 border-2 border-line bg-transparent p-0" aria-labelledby={`tw-${t.key}`} />
                  {String(v)}
                </label>
              )}
              {t.type === "seg" && (
                <div role="group" aria-labelledby={`tw-${t.key}`} className="grid border-2 border-text" style={{ gridTemplateColumns: `repeat(${t.options.length}, minmax(0,1fr))` }}>
                  {t.options.map(([val, lab]) => (
                    <button key={val} type="button" onClick={() => set(t.key, val)} aria-pressed={v === val} className="label min-h-11 text-xs" style={{ background: v === val ? "var(--text)" : "transparent", color: v === val ? "var(--bg)" : "var(--text)" }}>
                      {lab}
                    </button>
                  ))}
                </div>
              )}
              {t.type === "toggle" && (
                <button type="button" role="switch" aria-checked={Boolean(v)} aria-labelledby={`tw-${t.key}`} onClick={() => set(t.key, !v)} className="flex h-11 w-[72px] border-2 border-text p-1" style={{ justifyContent: v ? "flex-end" : "flex-start", background: v ? "var(--accent)" : "transparent" }}>
                  <span className="block h-8 w-8" style={{ background: v ? "var(--ink)" : "var(--text)" }} />
                </button>
              )}
              {t.type === "range" && (
                <input type="range" min={t.min} max={t.max} step={t.step} value={Number(v)} onChange={(e) => set(t.key, parseFloat(e.target.value))} aria-labelledby={`tw-${t.key}`} className="h-11 w-full" style={{ accentColor: "var(--accent)" }} />
              )}
            </div>
          );
        })}
        <button type="button" onClick={reset} className="label mt-5 min-h-12 w-full border-[3px] border-text bg-transparent text-[13px]">
          ↺ Visszaállítás alapértelmezettre
        </button>
      </aside>
    </>
  );
}
