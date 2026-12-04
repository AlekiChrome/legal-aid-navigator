import type { Lang } from "./messages";

/** The parts of a SpeechSynthesisVoice we look at, so this can be tested without a browser. */
export type VoiceLike = { name: string; lang: string; localService?: boolean; default?: boolean };

// Words that devices use for their higher-quality, more natural-sounding voices.
const NATURAL = /\b(natural|neural|premium|enhanced|siri|wavenet|studio)\b/i;
// Well-known clear voices on Apple, Windows and Android devices.
const KNOWN_GOOD: Record<Lang, RegExp> = {
  en: /\b(samantha|ava|allison|evan|zoe|nathan|aria|jenny|guy|michelle|google us english)\b/i,
  es: /\b(paulina|monica|mónica|jorge|juan|marisol|dalia|elvira|alvaro|google español)\b/i,
  // Mandarin voices: Apple (Tingting, Meijia), Microsoft (Xiaoxiao, Yunxi, Huihui), Google (普通话).
  zh: /(tingting|ting-ting|meijia|mei-jia|xiaoxiao|xiaoyi|yunxi|yunjian|huihui|普通话|普通話)/i,
};
// Novelty and robotic voices that are hard to understand.
const AVOID = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|espeak)\b/i;

const PREFERRED_REGION: Record<Lang, string[]> = {
  en: ["en-us", "en-gb", "en-ca", "en-au"],
  es: ["es-us", "es-mx", "es-419", "es-es"],
  // Mandarin from mainland China first, since the text is Simplified Chinese. zh-HK voices speak Cantonese.
  zh: ["zh-cn", "zh-sg", "zh-tw", "zh-hk"],
};

/** Higher is better. Voices in the wrong language score below zero. */
export function scoreVoice(v: VoiceLike, lang: Lang): number {
  const tag = v.lang.replace("_", "-").toLowerCase();
  if (!tag.startsWith(lang)) return -1;
  if (AVOID.test(v.name)) return 0;
  let score = 1;
  const region = PREFERRED_REGION[lang].indexOf(tag);
  score += region === -1 ? 0 : 4 - region; // closer to how New Yorkers speak
  if (NATURAL.test(v.name)) score += 20;
  if (/\bonline\b/i.test(v.name)) score += 15; // e.g. Microsoft Edge "Online (Natural)" voices
  if (/^google\b/i.test(v.name)) score += 12;
  if (KNOWN_GOOD[lang].test(v.name)) score += 8;
  if (v.default) score += 1;
  return score;
}

/** Picks the clearest, most human-sounding voice the device has for this language, or null. */
export function pickVoice<V extends VoiceLike>(voices: V[], lang: Lang): V | null {
  let best: V | null = null;
  let bestScore = 0;
  for (const v of voices) {
    const s = scoreVoice(v, lang);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

const DAYS: Record<Lang, Record<string, string>> = {
  en: { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" },
  es: { lun: "lunes", mar: "martes", "mié": "miércoles", mie: "miércoles", jue: "jueves", vie: "viernes", "sáb": "sábado", sab: "sábado", dom: "domingo" },
  zh: {}, // Chinese hours are already written the way they're said: 周一至周五 上午9点至下午5点
};

/**
 * Rewrites the short forms people read easily but voices stumble on:
 * "Mon–Fri 9am–5pm · closes 5pm" becomes "Monday to Friday, 9 a.m. to 5 p.m., closes 5 p.m."
 */
export function speakableText(text: string, lang: Lang): string {
  if (lang === "zh") return text.replace(/\s*·\s*/g, "，").replace(/。{2,}/g, "。");
  const to = lang === "es" ? " a " : " to ";
  const days = DAYS[lang];
  const day = (d: string) => days[d.toLowerCase()] ?? d;
  return text
    .replace(/\b([A-Za-zÁ-úé]{3})\s*[–-]\s*([A-Za-zÁ-úé]{3})\b/g, (m, a, b) =>
      days[a.toLowerCase()] && days[b.toLowerCase()] ? `${day(a)}${to}${day(b)}` : m,
    )
    .replace(/(\d|\d\s?[ap]m)\s*[–-]\s*(\d)/gi, `$1${to}$2`)
    .replace(/(\d)\s*(am|pm)\b/gi, (_m, n, ap) => `${n} ${ap.toLowerCase() === "am" ? "a.m." : "p.m."}`)
    .replace(/\s*·\s*/g, ", ")
    .replace(/\.{2,}/g, ".")
    .replace(/\s{2,}/g, " ");
}

/**
 * Splits text into short pieces at sentence and line breaks, so the voice
 * pauses naturally between them instead of running everything together.
 */
export function speechChunks(text: string, lang: Lang = "en"): string[] {
  return speakableText(text, lang)
    .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])|(?<=[。！？])|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
