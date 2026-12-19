"use client";
import { useState } from "react";
import { FacebookIcon, LinkIcon } from "./Icons";

/** Megosztás: Facebook elsődlegesen (sharer – működik az FB in-app böngészőben is), plusz link másolása. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const copy = async () => {
    try {
      if (navigator.share && /FBAN|FBAV|Instagram/i.test(navigator.userAgent)) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Másold ki a linket:", url);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="mr-1.5 font-label text-[13px] text-muted">MEGOSZTÁS</span>
      <a
        href={fb}
        target="_blank"
        rel="noopener"
        className="inline-flex min-h-12 items-center gap-2.5 bg-[#1877F2] px-[22px] py-2 font-label text-sm font-bold text-white"
        style={{ boxShadow: "5px 5px 0 var(--accent)" }}
      >
        <FacebookIcon size={18} />
        Megosztom a Facebookon
      </a>
      <button type="button" onClick={copy} className="inline-flex min-h-12 items-center gap-2 border-2 border-line bg-transparent px-[18px] font-label text-[13px]">
        <LinkIcon /> {copied ? "Másolva ✓" : "Link másolása"}
      </button>
      <span aria-live="polite" className="sr-only">{copied ? "A link a vágólapra került" : ""}</span>
    </div>
  );
}
