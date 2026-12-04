import type { IssueArea } from "../directory/types";

/**
 * Maps a resident's free text to an issue area using keyword rules.
 * Deliberately simple and auditable: the output only chooses which menu
 * branch to follow, and is never shown to the resident. When AI understanding
 * is on (src/lib/ai/understand.ts) its labels are used first and these rules
 * are the fallback. Either way the output stays a category, never a reply.
 */
const KEYWORDS: Record<IssueArea, string[]> = {
  housing: [
    "evict", "eviction", "landlord", "rent", "lease", "housing court", "repair", "heat", "hot water",
    "mold", "nycha", "apartment", "tenant", "lockout", "locked out", "holdover", "nonpayment",
    "desaloj", "casero", "dueño", "renta", "alquiler", "apartamento", "inquilin", "calefacción", "calefaccion", "reparaci", "moho",
  ],
  benefits: [
    "snap", "food stamps", "ebt", "cash assistance", "medicaid", "benefits", "hra", "fair hearing", "wic",
    "ssi", "disability benefits", "public assistance",
    "beneficios", "cupones", "estampillas", "asistencia", "audiencia",
  ],
  work: [
    "wage", "wages", "unpaid", "paycheck", "boss", "fired", "job", "work", "overtime", "employer",
    "discrimination", "sick leave", "unemployment", "laid off",
    "salario", "sueldo", "jefe", "despido", "despidieron", "trabajo", "empleo", "horas extra", "desempleo",
  ],
  debt: [
    "debt", "collector", "collection", "credit", "garnish", "bankrupt", "foreclos", "loan", "sued for",
    "deuda", "cobrador", "crédito", "credito", "bancarrota", "embargo", "préstamo", "prestamo",
  ],
  immigration: [
    "immigration", "green card", "visa", "asylum", "deport", "ice", "citizenship", "daca", "tps", "work permit", "permit",
    "inmigración", "inmigracion", "asilo", "ciudadanía", "ciudadania", "permiso de trabajo", "permiso",
  ],
};

const MENU_NUMBERS: Record<string, IssueArea | "other"> = {
  "1": "housing",
  "2": "benefits",
  "3": "work",
  "4": "debt",
  "5": "immigration",
  "6": "other",
};

export function classifyIssue(input: string): IssueArea | "other" | undefined {
  const text = input.trim().toLowerCase();
  if (MENU_NUMBERS[text]) return MENU_NUMBERS[text];

  let best: IssueArea | undefined;
  let bestScore = 0;
  for (const [area, words] of Object.entries(KEYWORDS) as [IssueArea, string[]][]) {
    const score = words.reduce((n, w) => (matchesWord(text, w) ? n + 1 : n), 0);
    if (score > bestScore) {
      best = area;
      bestScore = score;
    }
  }
  return best;
}

function matchesWord(text: string, word: string): boolean {
  // Whole-word match so "ice" doesn't fire on "notice" or "price".
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}])${escaped}`, "u").test(text);
}
