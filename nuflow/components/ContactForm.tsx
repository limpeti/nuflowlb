"use client";
import { useState } from "react";

/**
 * "Írj nekünk" űrlap. Statikus oldalon nincs szerver, ezért elküldéskor a látogató levelezőjét nyitja meg
 * kitöltött levéllel. Később (Supabase vagy egy űrlapszolgáltatás) itt cserélhető valódi küldésre.
 */
export function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const field = "min-h-12 border-2 border-muted bg-white px-3.5 py-2.5 font-body text-base text-[#0f0f10]";
  const label = "flex flex-col gap-1.5 font-label text-xs text-muted";
  return (
    <form
      aria-label="Kapcsolati űrlap"
      className="flex flex-col gap-3.5 bg-surface p-6"
      style={{ boxShadow: "7px 7px 0 var(--accent)" }}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const body = `${f.get("uzenet") || ""}\n\n— ${f.get("nev") || ""} (${f.get("email") || ""})`;
        if (email) window.location.href = `mailto:${email}?subject=${encodeURIComponent("NuFlow – üzenet")}&body=${encodeURIComponent(body)}`;
        setSent(true);
      }}
    >
      <h2 className="head m-0 text-[32px]">Írj nekünk</h2>
      <label className={label}>NÉV<input name="nev" type="text" autoComplete="name" required className={field} /></label>
      <label className={label}>E-MAIL<input name="email" type="email" autoComplete="email" required className={field} /></label>
      <label className={label}>ÜZENET<textarea name="uzenet" rows={4} required className={`${field} resize-y`} /></label>
      <button type="submit" className="head min-h-[52px] self-start border-[3px] border-ink bg-accent px-8 text-[22px] text-ink" style={{ boxShadow: "5px 5px 0 var(--text)" }}>
        Küldés →
      </button>
      <p aria-live="polite" className="m-0 font-label text-xs text-muted">
        {sent ? (email ? "Megnyílt a leveleződ a kész üzenettel – ott küldd el." : "Az e-mail cím még nincs beállítva (lib/site.ts).") : ""}
      </p>
    </form>
  );
}
