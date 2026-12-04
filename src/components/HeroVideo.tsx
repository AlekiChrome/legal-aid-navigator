"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/messages";
import { HERO_FOOTAGE, heroVideoSize, shouldPlayHeroVideo } from "@/lib/media/heroVideo";
import { HeroScene } from "./HeroScene";

const BASE = "/hero/brooklyn";
const PLAY: Record<Lang, string> = { en: "Play animation", es: "Reproducir animación", zh: "播放动画" };
const PAUSE: Record<Lang, string> = { en: "Pause animation", es: "Pausar animación", zh: "暂停动画" };

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

/**
 * The moving Brooklyn background at the top of the landing page: the drawn
 * scene, or real footage once it's been added with `npm run hero:encode`.
 *
 * Footage: the still photo shows right away, and the video downloads only
 * after the page has loaded, and only when the device isn't saving data,
 * isn't on a slow connection and hasn't asked for reduced motion.
 * Drawn scene: a few kilobytes of shapes, so it's always shown, but it holds
 * still for reduced motion and pauses when scrolled out of view.
 * Both have a pause button.
 */
export function HeroVideo({ lang }: { lang: Lang }) {
  const [size, setSize] = useState<"mobile" | "desktop" | null>(null);
  const [ready, setReady] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [moves, setMoves] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMoves(!reduce.matches);
    const box = boxRef.current;
    const io = box ? new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting)) : null;
    if (box && io) io.observe(box);
    if (!HERO_FOOTAGE) return () => io?.disconnect();

    const decide = () => {
      const net = (navigator as Navigator & { connection?: NetworkInfo }).connection;
      const ok = shouldPlayHeroVideo({ reducedMotion: reduce.matches, saveData: net?.saveData, effectiveType: net?.effectiveType });
      if (ok) setSize(heroVideoSize(window.innerWidth));
    };
    // Wait until everything else on the page has loaded, then until the browser is idle.
    const start = () =>
      "requestIdleCallback" in window ? window.requestIdleCallback(decide, { timeout: 3000 }) : setTimeout(decide, 1200);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      io?.disconnect();
      window.removeEventListener("load", start);
    };
  }, []);

  const paused = userPaused || offscreen;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => undefined);
  }, [paused, ready]);

  const showButton = HERO_FOOTAGE ? ready : moves;
  const label = (userPaused ? PLAY : PAUSE)[lang];

  return (
    <div className="hero-media" ref={boxRef}>
      {HERO_FOOTAGE ? (
        <>
          <picture aria-hidden="true">
            <source media="(max-width: 720px)" srcSet={`${BASE}-poster-mobile.jpg`} />
            <img src={`${BASE}-poster-desktop.jpg`} alt="" className="hero-poster" fetchPriority="high" />
          </picture>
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
        </>
      ) : (
        <HeroScene paused={paused} />
      )}
      <div className="hero-shade" aria-hidden="true" />
      {showButton && (
        <button type="button" className="hero-pause" onClick={() => setUserPaused((p) => !p)} aria-label={label} aria-pressed={userPaused}>
          {userPaused ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
