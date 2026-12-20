"use client";
import { useState } from "react";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/admin/api/login/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Sikertelen belépés.");
      window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sikertelen belépés.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label htmlFor="admin-pw" className="font-label text-xs font-bold uppercase text-chrome-muted">Jelszó</label>
      <input
        id="admin-pw"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "admin-pw-err" : undefined}
        className="min-h-12 w-full border-2 border-chrome-line bg-[var(--chrome-surface)] px-3.5 text-[17px] text-chrome-text focus-visible:border-[var(--accent)] focus-visible:outline-none"
      />
      {error && <p id="admin-pw-err" role="alert" className="m-0 font-label text-[13px] font-bold text-[#ff6b6b]">{error}</p>}
      <button type="submit" disabled={busy || !password} className="adm-btn adm-btn--primary min-h-12 text-[15px]">
        {busy ? "Belépés…" : "Belépés"}
      </button>
    </form>
  );
}
