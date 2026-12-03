import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";

export const CorrectionInput = z.object({
  listingId: z.string().regex(/^[a-z0-9-]+$/),
  reporterType: z.enum(["organization", "resident", "partner", "other"]),
  field: z.enum(["phone", "address", "hours", "eligibility", "languages", "issue_areas", "closed", "other"]),
  note: z.string().trim().min(3).max(1000),
  /** Optional, only so the steward can follow up. Organizations usually leave it; residents rarely need to. */
  contact: z.string().trim().max(200).optional().or(z.literal("")),
});

export type CorrectionInput = z.infer<typeof CorrectionInput>;

export type Correction = CorrectionInput & {
  id: string;
  createdAt: string;
  status: "open" | "resolved";
  /** Reports that a phone or address is wrong pause the listing until re-checked. */
  pausesListing: boolean;
};

export interface CorrectionStore {
  add(input: CorrectionInput): Promise<Correction>;
  list(): Promise<Correction[]>;
}

const PAUSING_FIELDS = new Set<CorrectionInput["field"]>(["phone", "address", "closed"]);

export function toCorrection(input: CorrectionInput, now = new Date()): Correction {
  return {
    ...input,
    contact: input.contact || undefined,
    id: randomUUID(),
    createdAt: now.toISOString(),
    status: "open",
    pausesListing: PAUSING_FIELDS.has(input.field),
  };
}

/**
 * Appends corrections to a JSON-lines file. Good enough for local development
 * and a review workflow in git; replace with a database table for production.
 */
export class FileCorrectionStore implements CorrectionStore {
  constructor(private file = path.join(process.cwd(), "data", "runtime", "corrections.jsonl")) {}

  async add(input: CorrectionInput) {
    const correction = toCorrection(input);
    await mkdir(path.dirname(this.file), { recursive: true });
    await appendFile(this.file, JSON.stringify(correction) + "\n", "utf-8");
    return correction;
  }

  async list() {
    try {
      const raw = await readFile(this.file, "utf-8");
      return raw
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Correction);
    } catch {
      return [];
    }
  }
}

export const corrections: CorrectionStore = new FileCorrectionStore();
