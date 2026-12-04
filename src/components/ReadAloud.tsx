"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import { pickVoice, speechChunks } from "@/lib/i18n/voices";

const PAUSE_MS = 250;

/**
 * Reads text out loud with the phone or computer's own voice (no audio is
 * sent anywhere). Picks the clearest, most natural voice the device has for
 * the page language, and pauses briefly between sentences. Hidden on
 * browsers that can't speak.
 */
export function ReadAloud({ text, lang }: { text: string; lang: Lang }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const runRef = useRef(0); // bumps on every start/stop so old sentences stop queuing
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = UI[lang];

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSupported(true);
    const synth = window.speechSynthesis;
    // Many browsers load their voice list a moment after the page does.
    const choose = () => {
      voiceRef.current = pickVoice(synth.getVoices(), lang);
    };
    choose();
    synth.addEventListener("voiceschanged", choose);
    return () => {
      synth.removeEventListener("voiceschanged", choose);
      runRef.current++;
      if (timerRef.current) clearTimeout(timerRef.current);
      synth.cancel();
    };
  }, [lang]);

  if (!supported) return null;

  function stop() {
    runRef.current++;
    if (timerRef.current) clearTimeout(timerRef.current);
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function toggle() {
    if (speaking) return stop();
    const synth = window.speechSynthesis;
    synth.cancel(); // stop any other card that's reading
    const run = ++runRef.current;
    const chunks = speechChunks(text, lang);
    const voice = voiceRef.current ?? pickVoice(synth.getVoices(), lang);

    const say = (i: number) => {
      if (run !== runRef.current) return;
      if (i >= chunks.length) return setSpeaking(false);
      const u = new SpeechSynthesisUtterance(chunks[i]);
      u.lang = voice?.lang ?? (lang === "es" ? "es-US" : "en-US");
      if (voice) u.voice = voice;
      u.rate = 0.92;
      u.pitch = 1;
      u.onend = () => {
        timerRef.current = setTimeout(() => say(i + 1), PAUSE_MS);
      };
      u.onerror = () => {
        if (run === runRef.current) setSpeaking(false);
      };
      synth.speak(u);
    };

    setSpeaking(true);
    say(0);
  }

  return (
    <button type="button" className="read-aloud" onClick={toggle} aria-pressed={speaking}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {speaking ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
      </svg>
      {speaking ? t.stopReading : t.readAloud}
    </button>
  );
}
