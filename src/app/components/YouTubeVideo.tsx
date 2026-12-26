"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

/* ── A YouTube video behind our own click-to-play cover ─────────
   Until someone presses play the page shows only our cover image: no YouTube
   script, request or cookie. The privacy policy says so; keep it true. Then it
   swaps in YouTube's privacy-enhanced player (youtube-nocookie.com), which
   starts at once. Used by the home page's office tour and the product page. */

export const youtubeWatchUrl = (id: string, vertical = false) =>
  vertical ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;

type Props = {
  id: string;
  title: string;
  poster: { src: string; srcSet?: string; sizes?: string };
  /* A YouTube Short: a tall 9:16 frame instead of 16:9 */
  vertical?: boolean;
  /* A small tag on the cover, e.g. "OFFICE TOUR" */
  label?: string;
  /* Set to start it from elsewhere on the page (a "Watch video" button) */
  playing?: boolean;
  onPlay?: () => void;
  className?: string;
};

export function YouTubeVideo({ id, title, poster, vertical = false, label, playing: startedOutside = false, onPlay, className = "" }: Props) {
  const [clicked, setClicked] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const playing = clicked || startedOutside;
  const frame = useRef<HTMLIFrameElement>(null);

  // The play button disappears, so hand keyboard focus to the player
  useEffect(() => {
    if (playing) frame.current?.focus({ preventScroll: true });
  }, [playing]);

  return (
    <div
      className={[
        "relative w-full overflow-hidden bg-pack ring-1 ring-ink/5 shadow-[0_32px_64px_-32px_rgba(12,35,80,0.55)]",
        vertical ? "aspect-[9/16] rounded-[28px]" : "aspect-video rounded-[20px] md:rounded-[28px]",
        className,
      ].join(" ")}
    >
      {playing ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share"
          allowFullScreen
          // YouTube refuses to play embeds that send no referrer
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setClicked(true);
            onPlay?.();
          }}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 size-full cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand"
        >
          {!posterFailed && (
            <img
              src={poster.src}
              srcSet={poster.srcSet}
              sizes={poster.sizes}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setPosterFailed(true)}
              className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#081a3d]/55 via-transparent via-40% to-transparent" />
          {label && (
            <span aria-hidden className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1 text-white text-[12px] font-bold leading-4 tracking-[0.04em] backdrop-blur-sm">
              <Play className="size-3 fill-current" strokeWidth={0} />
              {label}
            </span>
          )}
          <span aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span
              className={[
                "flex items-center justify-center rounded-full bg-brand text-white ring-8 ring-white/35 shadow-[0_12px_30px_-8px_rgba(0,40,110,0.6)] transition-transform duration-300 group-hover:scale-110",
                vertical ? "size-[72px]" : "size-16 md:size-20",
              ].join(" ")}
            >
              <Play className={`${vertical ? "size-7" : "size-6 md:size-8"} translate-x-0.5 fill-current`} strokeWidth={0} />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
