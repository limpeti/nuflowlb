// A Tweaks panel beállításai. A panel ebből a tömbből generálódik:
// új beállítás = egy új elem (kulcs, címke, típus, alapérték, és hogy melyik CSS-változót / attribútumot írja).

export type TweakApply = { cssVar?: string; attr?: string; map?: Record<string, string> };
export type Tweak =
  | { key: string; label: string; type: "swatch"; options: string[]; default: string; apply: TweakApply[] }
  | { key: string; label: string; type: "color"; default: string; apply: TweakApply[] }
  | { key: string; label: string; type: "seg"; options: [string, string][]; default: string; apply: TweakApply[] }
  | { key: string; label: string; type: "toggle"; default: boolean; apply: TweakApply[] }
  | { key: string; label: string; type: "range"; min: number; max: number; step: number; default: number; apply: TweakApply[] };

export const TWEAKS: Tweak[] = [
  { key: "accent", label: "Akcentszín", type: "swatch", options: ["#1ca3a6", "#b6ff00", "#ff8a00", "#ff4fd8", "#ffc400"], default: "#1ca3a6", apply: [{ cssVar: "--accent" }] },
  { key: "catLb", label: "Limp Bizkit szín", type: "color", default: "#c20a0a", apply: [{ cssVar: "--cat-lb" }] },
  { key: "catNm", label: "Nu Metal szín", type: "color", default: "#b4b3ff", apply: [{ cssVar: "--cat-nm" }] },
  { key: "catRap", label: "Rap szín", type: "color", default: "#23be3d", apply: [{ cssVar: "--cat-rap" }] },
  { key: "tickerBg", label: "Friss-sáv színe", type: "swatch", options: ["#2d2e28", "#0b0b0c", "#b6ff00", "#c20a0a", "#ededed"], default: "#2d2e28", apply: [{ cssVar: "--ticker-bg" }, { cssVar: "--ticker-text", map: { "#b6ff00": "#0b0b0c", "#ededed": "#0b0b0c" } }] },
  { key: "theme", label: "Téma", type: "seg", options: [["light", "Világos"], ["dark", "Sötét"]], default: "light", apply: [{ attr: "data-theme" }] },
  { key: "grainOn", label: "Grain overlay", type: "toggle", default: false, apply: [{ attr: "data-grain" }] },
  { key: "grain", label: "Grain erőssége", type: "range", min: 0, max: 1, step: 0.05, default: 0.45, apply: [{ cssVar: "--grain-strength" }] },
  { key: "density", label: "Hírrács sűrűsége", type: "seg", options: [["compact", "Kompakt"], ["normal", "Normál"], ["spacious", "Tágas"]], default: "compact", apply: [{ attr: "data-density" }] },
  { key: "cardStyle", label: "Kártyastílus", type: "seg", options: [["offset", "Offset"], ["plain", "Sima"], ["frame", "Keretes"]], default: "offset", apply: [{ attr: "data-card" }] },
  { key: "sticker", label: "Matricaméret", type: "seg", options: [["S", "S"], ["M", "M"], ["L", "L"], ["XL", "XL"]], default: "S", apply: [{ cssVar: "--chip", map: { S: "0.85", M: "1", L: "1.3", XL: "1.6" } }] },
  { key: "filterSize", label: "Szűrőgombok", type: "seg", options: [["S", "S"], ["M", "M"], ["L", "L"]], default: "S", apply: [{ cssVar: "--fb", map: { S: "0.68", M: "0.82", L: "1" } }] },
  { key: "tagSize", label: "Tagek", type: "seg", options: [["S", "S"], ["M", "M"], ["L", "L"]], default: "S", apply: [{ cssVar: "--tg", map: { S: "0.85", M: "1", L: "1.25" } }] },
  {
    key: "font", label: "Címsor-font", type: "seg", options: [["anton", "Anton"], ["bebas", "Bebas"], ["oswald", "Oswald"]], default: "anton",
    apply: [
      { cssVar: "--font-head", map: { anton: "var(--font-anton), Impact, sans-serif", bebas: "var(--font-bebas), Impact, sans-serif", oswald: "var(--font-oswald), Impact, sans-serif" } },
      { cssVar: "--head-w", map: { anton: "400", bebas: "400", oswald: "700" } },
    ],
  },
  { key: "anim", label: "Animációk", type: "toggle", default: true, apply: [{ attr: "data-anim" }] },
];

export type TweakValues = Record<string, string | number | boolean>;
export const STORAGE_KEY = "nuflow-tweaks";
export const defaultTweaks = (): TweakValues => Object.fromEntries(TWEAKS.map((t) => [t.key, t.default]));

/** Beállítás → <html> attribútum / CSS-változó. Ugyanez a logika fut a lap betöltése előtt is (villanásmentesen). */
export function applyTweaks(values: TweakValues, root: HTMLElement = document.documentElement) {
  for (const t of TWEAKS) {
    const v = values[t.key] ?? t.default;
    for (const a of t.apply) {
      const raw = typeof v === "boolean" ? (v ? "on" : "off") : String(v);
      const out = a.map ? a.map[raw] ?? (a.cssVar === "--ticker-text" ? "" : raw) : raw;
      if (a.attr) root.setAttribute(a.attr, out);
      if (a.cssVar) out ? root.style.setProperty(a.cssVar, out) : root.style.removeProperty(a.cssVar);
    }
  }
}

/** A <head>-be kerülő, első festés előtt futó szkript (localStorage → html). */
export function tweaksInitScript() {
  return `(function(){try{var T=${JSON.stringify(TWEAKS.map((t) => ({ k: t.key, d: t.default, a: t.apply })))};var s=JSON.parse(localStorage.getItem(${JSON.stringify(
    STORAGE_KEY,
  )})||"{}")||{};var r=document.documentElement;T.forEach(function(t){var v=s[t.k]!==undefined?s[t.k]:t.d;t.a.forEach(function(a){var raw=typeof v==="boolean"?(v?"on":"off"):String(v);var out=a.map?(a.map[raw]!==undefined?a.map[raw]:(a.cssVar==="--ticker-text"?"":raw)):raw;if(a.attr)r.setAttribute(a.attr,out);if(a.cssVar){if(out)r.style.setProperty(a.cssVar,out);else r.style.removeProperty(a.cssVar);}});});}catch(e){}})();`;
}
