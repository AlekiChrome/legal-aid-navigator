/**
 * Safety checks in plain code. They run on every message before anything
 * else, whether or not the AI is on, and the AI can only add a safety
 * warning, never remove one.
 */
export type Urgency = "danger" | "court_soon";

const DANGER = [
  /\b(danger|dangerous|unsafe|not safe|hurt(ing)?|hit me|hits me|beat(ing)? me|attack(ed|ing)?|threaten(ed|ing)? to (kill|hurt)|kill|weapon|gun|knife|abus(e|ed|ing)|bleeding|emergency)\b/i,
  /\b(peligro|peligroso|inseguro|me peg(a|ó|o)|golpe(a|ó|o|ando)|me amenaz(a|ó|o) con (matar|lastimar)|matar|arma|pistola|cuchillo|abus(o|ando)|sangr(e|ando)|emergencia)\b/i,
];

const COURT = /\b(court|housing court|hearing|judge|juicio|corte|tribunal|audiencia|juez)\b/i;
const SOON = /\b(today|tonight|tomorrow|tmrw|in (1|2|one|two) days?|this morning|hoy|mañana|manana|en (1|2|uno|dos) d[ií]as?)\b/i;

export function detectUrgency(text: string): Urgency | undefined {
  if (DANGER.some((re) => re.test(text))) return "danger";
  if (COURT.test(text) && SOON.test(text)) return "court_soon";
  return undefined;
}

const NO_ANSWERS = new Set(["no", "nope", "nah", "no one", "nobody", "neither", "none", "nadie", "ninguno", "ninguna", "no hay", "tampoco"]);

/** "No", "nope", "nadie" and similar answers to the safety question. */
export function isNoAnswer(text: string): boolean {
  return NO_ANSWERS.has(text.trim().toLowerCase().replace(/[.!¡]+/g, ""));
}

const SPANISH_HINTS =
  /[ñ¿¡]|\b(hola|mi|tengo|necesito|ayuda|casero|dueño|desalojo|desalojar|quieren|trabajo|jefe|pagan|deuda|cobrador|inmigración|inmigracion|por favor|gracias|hablo|español|espanol|vivienda|renta|corte)\b/i;

/** A cheap guess used when the AI is off: Spanish if it has clear Spanish words. */
export function guessLanguage(text: string): "en" | "es" {
  return SPANISH_HINTS.test(text) ? "es" : "en";
}
