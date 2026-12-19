"use client";
import Image from "next/image";
import { useState } from "react";
import { PlayIcon } from "./Icons";

/** Lusta YouTube: előbb csak az előnézeti kép, a lejátszó (youtube-nocookie) kattintásra töltődik be. */
export function YouTubeEmbed({ videoId, title = "YouTube videó" }: { videoId: string; title?: string }) {
  const [play, setPlay] = useState(false);
  const valid = /^[A-Za-z0-9_-]{11}$/.test(videoId);
  if (play && valid) {
    return (
      <div className="relative aspect-video w-full border-[3px] border-text bg-black">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlay(true)}
      aria-label={`Videó lejátszása: ${title}`}
      className="relative grid aspect-video w-full place-items-center border-[3px] border-text bg-[#151517] p-0 text-[#ededed]"
    >
      {valid && <Image src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" fill sizes="720px" className="object-cover opacity-80" />}
      <span className="relative grid h-24 w-24 place-items-center bg-accent text-ink" style={{ boxShadow: "6px 6px 0 #ededed" }}>
        <PlayIcon size={36} />
      </span>
      {!valid && <span className="absolute bottom-3.5 left-4 font-label text-xs">YOUTUBE · [VIDEÓ ID]</span>}
    </button>
  );
}
