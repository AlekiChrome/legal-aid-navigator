import type { IssueArea } from "../directory/types";

/**
 * Maps a resident's free text to an issue area using keyword rules.
 * Deliberately simple and auditable: the output only chooses which menu
 * branch to follow, and is never shown to the resident. A small model can be
 * swapped in behind the same signature later if partners find the rules miss
 * too often, but its output must stay a category, never a reply.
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
  debt_jobs: [
    "debt", "collector", "unpaid", "collection", "credit", "wage", "wages", "paid", "paycheck", "boss", "fired",
    "job", "work", "overtime", "garnish",
    "deuda", "cobrador", "salario", "sueldo", "pago", "jefe", "despido", "trabajo",
  ],
  immigration: [
    "immigration", "green card", "visa", "asylum", "deport", "ice", "citizenship", "daca", "tps", "work permit",
    "inmigración", "inmigracion", "asilo", "ciudadanía", "ciudadania", "permiso de trabajo",
  ],
};

const MENU_NUMBERS: Record<string, IssueArea | "other"> = {
  "1": "housing",
  "2": "benefits",
  "3": "debt_jobs",
  "4": "immigration",
  "5": "other",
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
