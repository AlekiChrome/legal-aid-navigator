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

const QUICK: { word: RegExp; en: Option; es: Option; zh: Option }[] = [
  { word: /\bMORE\b|\bMAS\b|“更多”/, en: { send: "MORE", label: "More options" }, es: { send: "MAS", label: "Más opciones" }, zh: { send: "更多", label: "更多选择" } },
  { word: /\bREADY\b|\bLISTO\b|“准备”/, en: { send: "READY", label: "What to have ready" }, es: { send: "LISTO", label: "Qué tener listo" }, zh: { send: "准备", label: "要准备什么" } },
  { word: /\bCALL\b|\bLLAMAR\b|“电话”/, en: { send: "CALL", label: "Phone numbers" }, es: { send: "LLAMAR", label: "Números de teléfono" }, zh: { send: "电话", label: "电话号码" } },
  { word: /\bSKIP\b|\bSALTAR\b|“跳过”/, en: { send: "SKIP", label: "Skip" }, es: { send: "SALTAR", label: "Omitir" }, zh: { send: "跳过", label: "跳过" } },
  { word: /\bMENU\b|“菜单”/, en: { send: "MENU", label: "Start over" }, es: { send: "MENU", label: "Empezar de nuevo" }, zh: { send: "菜单", label: "重新开始" } },
];

/** Quick replies for the keywords a reply mentions. STOP is left out on the web: closing the chat does the same. */
export function quickReplies(reply: string): Option[] {
  const lang = /[\u4e00-\u9fff]/.test(reply) ? "zh" : /\bResponda\b|\bEnvíe\b/.test(reply) ? "es" : "en";
  return QUICK.filter((q) => q.word.test(reply)).map((q) => q[lang]);
}

/**
 * On the web, the quick-reply buttons replace texting instructions like
 * "Reply MORE for more options." Those sentences are dropped; every other
 * sentence, including "A referral isn't a promise", is kept word for word.
 */
export function webText(reply: string): string {
  return reply
    .split("\n")
    .map((line) => {
      const chinese = /[\u4e00-\u9fff]/.test(line);
      return line
        .split(chinese ? /(?<=[。！？])/ : /(?<=[.!?])\s+/)
        .filter((s) => !/^(Reply|Responda|回复)/.test(s.trim()))
        .join(chinese ? "" : " ");
    })
    .filter((line, i, all) => line.trim() || (i > 0 && all[i - 1].trim()))
    .join("\n")
    .trim();
}
