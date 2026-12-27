"use client";
import { useState } from "react";

/** Web3Forms hozzáférési kulcs. Nyilvános (a szolgáltató szerint nem titok), ezért NEXT_PUBLIC_; build-időben kerül a kódba. */
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * "Írj nekünk" űrlap. Ha be van állítva a Web3Forms kulcs, az üzenet közvetlenül a NuFlow e-mail címére megy
 * (a látogató levelezőjétől függetlenül). Kulcs nélkül (pl. helyben) a régi mód: megnyitja a látogató levelezőjét.
 */
export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const field = "min-h-12 border-2 border-muted bg-white px-3.5 py-2.5 font-body text-base text-[#0f0f10]";
  const label = "flex flex-col gap-1.5 font-label text-xs text-muted";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);

    if (!WEB3FORMS_KEY) {
      const body = `${f.get("uzenet") || ""}\n\n— ${f.get("nev") || ""} (${f.get("email") || ""})`;
      if (email) window.location.href = `mailto:${email}?subject=${encodeURIComponent("NuFlow – üzenet")}&body=${encodeURIComponent(body)}`;
      setStatus("sent");
      return;
    }

    setStatus("sending");
    setError("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: "NuFlow – új üzenet az oldalról",
          from_name: "NuFlow weboldal",
          name: f.get("nev"),
          email: f.get("email"), // erre válaszolhatsz közvetlenül (reply-to)
          message: f.get("uzenet"),
          botcheck: f.get("botcheck") ? true : "", // spamrobot-csapda: ember nem látja, nem pipálja be
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error(res.status === 429 ? "Túl sok üzenet rövid idő alatt – próbáld újra pár perc múlva." : "");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError((err as Error).message || "Nem sikerült elküldeni az üzenetet. Próbáld újra, vagy írj közvetlenül e-mailt.");
      setStatus("error");
    }
  }

  return (
    <form aria-label="Kapcsolati űrlap" className="flex flex-col gap-3.5 bg-surface p-6" style={{ boxShadow: "7px 7px 0 var(--accent)" }} onSubmit={onSubmit}>
      <h2 className="head m-0 text-[32px]">Írj nekünk</h2>
      <label className={label}>NÉV<input name="nev" type="text" autoComplete="name" required maxLength={120} className={field} /></label>
      <label className={label}>E-MAIL<input name="email" type="email" autoComplete="email" required maxLength={200} className={field} /></label>
      <label className={label}>ÜZENET<textarea name="uzenet" rows={4} required maxLength={5000} className={`${field} resize-y`} /></label>
      {/* Spamrobot-csapda (Web3Forms "botcheck"): rejtett, ember nem látja és nem tölti ki. */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" style={{ display: "none" }} />
      <button
        type="submit"
        disabled={status === "sending"}
        className="head min-h-[52px] self-start border-[3px] border-ink bg-accent px-8 text-[22px] text-ink disabled:cursor-wait disabled:opacity-70"
        style={{ boxShadow: "5px 5px 0 var(--text)" }}
      >
        {status === "sending" ? "Küldés…" : "Küldés →"}
      </button>
      <p aria-live="polite" className={`m-0 font-label text-xs ${status === "error" ? "text-[var(--danger)]" : "text-muted"}`}>
        {status === "sent" && (WEB3FORMS_KEY ? "Köszönjük, megkaptuk az üzeneted! Hamarosan válaszolunk. 🤘" : email ? "Megnyílt a leveleződ a kész üzenettel – ott küldd el." : "")}
        {status === "error" && error}
      </p>
    </form>
  );
}
