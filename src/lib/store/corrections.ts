import { randomUUID } from "node:crypto";
import { z } from "zod";
import { JsonlFile, type Log } from "./jsonl";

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

/** Stores reports in the app's log: a file locally, Redis in production. */
export class LogCorrectionStore implements CorrectionStore {
  constructor(private log: Log<Correction> = JsonlFile.at<Correction>("corrections.jsonl")) {}

  async add(input: CorrectionInput) {
    const correction = toCorrection(input);
    await this.log.add(correction);
    return correction;
  }

  list() {
    return this.log.list();
  }
}

export const corrections: CorrectionStore = new LogCorrectionStore();
