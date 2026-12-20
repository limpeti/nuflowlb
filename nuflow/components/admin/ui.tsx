"use client";
import { useEffect, useId, useState } from "react";

/** Címkézett mező: a label automatikusan a vezérlőhöz kötődik. */
export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: React.ReactNode;
  children: (id: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="adm-label">{label}</label>
      {children(id)}
      {hint && <p className="m-0 text-[13px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export type Status = { kind: "ok" | "error"; text: string; link?: string } | null;

/** Visszajelzés mentés után; a képernyőolvasó is felolvassa. */
export function StatusLine({ status }: { status: Status }) {
  return (
    <div role="status" aria-live="polite">
      {status && (
        <p className={`adm-status m-0 text-[15px] ${status.kind === "error" ? "adm-status--error" : ""}`}>
          {status.text}
          {status.link && (
            <>
              {" "}
              <a href={status.link} target="_blank" rel="noreferrer" className="font-label text-[12px] underline">COMMIT ↗</a>
            </>
          )}
        </p>
      )}
    </div>
  );
}

/** Üzenet átvitele oldalváltáson át (pl. mentés után új oldalra lépünk). */
const FLASH_KEY = "nf-admin-flash";
export function setFlash(status: Status) {
  try {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify(status));
  } catch {}
}
export function takeFlash(): Status {
  try {
    const v = sessionStorage.getItem(FLASH_KEY);
    sessionStorage.removeItem(FLASH_KEY);
    return v ? (JSON.parse(v) as Status) : null;
  } catch {
    return null;
  }
}
/** A sessionStorage-ban hagyott üzenetet egyszer megjeleníti. */
export function useStatus() {
  const [status, setStatus] = useState<Status>(null);
  useEffect(() => {
    const f = takeFlash();
    if (f) setStatus(f);
  }, []);
  return [status, setStatus] as const;
}

export function FlashLine() {
  const [status] = useStatus();
  return status ? <div className="mb-5"><StatusLine status={status} /></div> : <div role="status" aria-live="polite" />;
}

/** Fájlválasztó gombként (a valódi input rejtett, de billentyűzettel elérhető). */
export function FileButton({ label, onFile, disabled }: { label: string; onFile: (f: File) => void; disabled?: boolean }) {
  return (
    <label className={`adm-btn adm-btn--sm cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--accent)] has-[:focus-visible]:outline-offset-2 ${disabled ? "pointer-events-none opacity-50" : ""}`}>
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
    </label>
  );
}

export function PageTitle({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-text pb-3">
      <h1 className="head m-0 text-[clamp(34px,4vw,52px)]">{children}</h1>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
