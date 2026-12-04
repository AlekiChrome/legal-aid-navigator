/**
 * Turns a text-message reply into something easier to use on the web:
 * numbered menu lines become buttons, keywords like MORE or READY become
 * quick replies, and phone numbers become tap-to-call links. The words stay
 * exactly as reviewed.
 */
export type Option = { send: string; label: string };
export type Piece = { text: string } | { phone: string; tel: string };

const OPTION_LINE = /^(\d)\s+(.+)$/;
const PHONE = /(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}|\b\d{3}\b(?= and ask| y pida))/g;

export function splitReply(reply: string): { text: string; options: Option[] } {
  const options: Option[] = [];
  const kept: string[] = [];
  for (const line of reply.split("\n")) {
    const m = line.trim().match(OPTION_LINE);
    if (m) options.push({ send: m[1], label: m[2] });
    else kept.push(line);
  }
  return { text: kept.join("\n").trim(), options };
}

export function linkPhones(text: string): Piece[] {
  const pieces: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(PHONE)) {
    if (m.index! > last) pieces.push({ text: text.slice(last, m.index) });
    pieces.push({ phone: m[0], tel: `tel:${m[0].replace(/[^\d]/g, "")}` });
    last = m.index! + m[0].length;
  }
  if (last < text.length) pieces.push({ text: text.slice(last) });
  return pieces;
}

const QUICK: { word: RegExp; en: Option; es: Option }[] = [
  { word: /\bMORE\b|\bMAS\b/, en: { send: "MORE", label: "More options" }, es: { send: "MAS", label: "Más opciones" } },
  { word: /\bREADY\b|\bLISTO\b/, en: { send: "READY", label: "What to have ready" }, es: { send: "LISTO", label: "Qué tener listo" } },
  { word: /\bCALL\b|\bLLAMAR\b/, en: { send: "CALL", label: "Phone numbers" }, es: { send: "LLAMAR", label: "Números de teléfono" } },
  { word: /\bSKIP\b|\bSALTAR\b/, en: { send: "SKIP", label: "Skip" }, es: { send: "SALTAR", label: "Omitir" } },
  { word: /\bMENU\b/, en: { send: "MENU", label: "Start over" }, es: { send: "MENU", label: "Empezar de nuevo" } },
];

/** Quick replies for the keywords a reply mentions. STOP is left out on the web: closing the chat does the same. */
export function quickReplies(reply: string): Option[] {
  const es = /\bResponda\b|\bEnvíe\b/.test(reply);
  return QUICK.filter((q) => q.word.test(reply)).map((q) => (es ? q.es : q.en));
}

/**
 * On the web, the quick-reply buttons replace texting instructions like
 * "Reply MORE for more options." Those sentences are dropped; every other
 * sentence, including "A referral isn't a promise", is kept word for word.
 */
export function webText(reply: string): string {
  return reply
    .split("\n")
    .map((line) =>
      line
        .split(/(?<=[.!?])\s+/)
        .filter((s) => !/^(Reply|Responda)\b/.test(s.trim()))
        .join(" "),
    )
    .filter((line, i, all) => line.trim() || (i > 0 && all[i - 1].trim()))
    .join("\n")
    .trim();
}
