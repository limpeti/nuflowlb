"use client";
import { useState } from "react";

/** Az Elérhetőség doboz e-mail sora: a cím levelezőt nyit, mellette "Másolás" gomb (sokaknál nincs beállított levelező). */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Régebbi / beágyazott böngészők (pl. Facebook in-app): régi módszer
      const t = document.createElement("textarea");
      t.value = email;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line py-1.5 font-label text-[15px]">
      <span>E-mail</span>
      <span className="flex min-w-0 items-center gap-2.5">
        <a href={`mailto:${email}`} className="break-all hover:text-[var(--ttl-hover)]">{email}</a>
        <button
          type="button"
          onClick={copy}
          title={copied ? "Másolva" : "E-mail cím másolása"}
          aria-label={`E-mail cím másolása: ${email}`}
          className="-my-1 inline-flex min-h-9 min-w-9 flex-none items-center justify-center gap-1.5 text-muted transition-colors hover:text-[var(--ttl-hover)]"
        >
          {copied ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden><path d="M4 12.5l5 5L20 6.5" /></svg>
              <span className="text-[11px] font-bold uppercase">Másolva</span>
            </>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="8" y="8" width="12" height="12" /><path d="M16 8V4H4v12h4" /></svg>
          )}
        </button>
        <span aria-live="polite" className="sr-only">{copied ? "Az e-mail cím a vágólapra került." : ""}</span>
      </span>
    </div>
  );
}
