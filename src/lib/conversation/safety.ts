/**
 * Safety checks in plain code. They run on every message before anything
 * else, whether or not the AI is on, and the AI can only add a safety
 * warning, never remove one.
 */
export type Urgency = "danger" | "court_soon";

const DANGER = [
  /\b(danger|dangerous|unsafe|not safe|hurt(ing)?|hit me|hits me|beat(ing)? me|attack(ed|ing)?|threaten(ed|ing)? to (kill|hurt)|kill|weapon|gun|knife|abus(e|ed|ing)|bleeding|emergency)\b/i,
  /\b(peligro|peligroso|inseguro|me peg(a|ó|o)|golpe(a|ó|o|ando)|me amenaz(a|ó|o) con (matar|lastimar)|matar|arma|pistola|cuchillo|abus(o|ando)|sangr(e|ando)|emergencia)\b/i,
  // Chinese has no spaces between words, so these match anywhere in the text.
  /(危险|不安全|打我|打了我|被打|伤害|威胁|要杀|杀了|拿刀|有刀|有枪|家暴|家庭暴力|虐待|流血|救命|紧急)/,
];

const COURT = /\b(court|housing court|hearing|judge|juicio|corte|tribunal|audiencia|juez)\b/i;
const SOON = /\b(today|tonight|tomorrow|tmrw|in (1|2|one|two) days?|this morning|hoy|mañana|manana|en (1|2|uno|dos) d[ií]as?)\b/i;
const COURT_ZH = /(法庭|法院|开庭|出庭|庭审|听证|法官)/;
const SOON_ZH = /(今天|今晚|明天|后天|两天内|2天内|2 天内|二天内)/;

export function detectUrgency(text: string): Urgency | undefined {
  if (DANGER.some((re) => re.test(text))) return "danger";
  if (COURT.test(text) && SOON.test(text)) return "court_soon";
  if (COURT_ZH.test(text) && SOON_ZH.test(text)) return "court_soon";
  return undefined;
}

const NO_ANSWERS = new Set(["no", "nope", "nah", "no one", "nobody", "neither", "none", "nadie", "ninguno", "ninguna", "no hay", "tampoco", "没有", "没", "不是", "没人", "没有人", "都没有", "不"]);

/** "No", "nope", "nadie" and similar answers to the safety question. */
export function isNoAnswer(text: string): boolean {
  return NO_ANSWERS.has(text.trim().toLowerCase().replace(/[.!¡。！]+/g, ""));
}

const SPANISH_HINTS =
  /[ñ¿¡]|\b(hola|mi|tengo|necesito|ayuda|casero|dueño|desalojo|desalojar|quieren|trabajo|jefe|pagan|deuda|cobrador|inmigración|inmigracion|por favor|gracias|hablo|español|espanol|vivienda|renta|corte)\b/i;

/** A cheap guess used when the AI is off: Chinese if it has Chinese characters, Spanish if it has clear Spanish words. */
export function guessLanguage(text: string): "en" | "es" | "zh" {
  if (/[\u4e00-\u9fff]/.test(text)) return "zh";
  return SPANISH_HINTS.test(text) ? "es" : "en";
}
