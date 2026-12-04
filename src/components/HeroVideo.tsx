"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/messages";
import { heroVideoSize, shouldPlayHeroVideo } from "@/lib/media/heroVideo";

const BASE = "/hero/brooklyn";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

/**
 * A quiet Brooklyn street scene behind the landing-page headline. The still
 * photo shows right away. The video downloads only after the page has
 * finished loading, and only when the device isn't saving data, isn't on a
 * slow connection and hasn't asked for reduced motion. It's silent and
 * decorative, and it has a pause button.
 */
export function HeroVideo({ lang }: { lang: Lang }) {
  const [size, setSize] = useState<"mobile" | "desktop" | null>(null);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const [hasPoster, setHasPoster] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // The photo may have failed before this code was ready to notice.
    const img = posterRef.current;
    if (img?.complete && img.naturalWidth === 0) setHasPoster(false);

    const decide = () => {
      const net = (navigator as Navigator & { connection?: NetworkInfo }).connection;
      const ok = shouldPlayHeroVideo({
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        saveData: net?.saveData,
        effectiveType: net?.effectiveType,
      });
      if (ok) setSize(heroVideoSize(window.innerWidth));
    };
    // Wait until everything else on the page has loaded, then until the browser is idle.
    const start = () =>
      "requestIdleCallback" in window ? window.requestIdleCallback(decide, { timeout: 3000 }) : setTimeout(decide, 1200);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => undefined);
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  const label = playing
    ? lang === "es" ? "Pausar video" : "Pause video"
    : lang === "es" ? "Reproducir video" : "Play video";

  return (
    <div className="hero-media">
      {hasPoster && (
        <picture aria-hidden="true">
          <source media="(max-width: 720px)" srcSet={`${BASE}-poster-mobile.jpg`} />
          {/* Until footage is added, the card simply stays brand green. */}
          <img src={`${BASE}-poster-desktop.jpg`} alt="" ref={posterRef} className="hero-poster" fetchPriority="high" onError={() => setHasPoster(false)} />
        </picture>
      )}
      {size && (
        <video
          ref={videoRef}
          className={`hero-video${ready ? " is-ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => setReady(true)}
          onError={() => setSize(null)}
        >
          <source src={`${BASE}-${size}.webm`} type='video/webm; codecs="av01.0.05M.08"' />
          <source src={`${BASE}-${size}.mp4`} type="video/mp4" />
        </video>
      )}
      <div className="hero-shade" aria-hidden="true" />
      {ready && (
        <button type="button" className="hero-pause" onClick={toggle} aria-label={label} aria-pressed={!playing}>
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
