import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Listing } from "../directory/types";
import type { CorrectionInput } from "./corrections";
import { JsonlFile, nycDate } from "./jsonl";

export const PARTNER_FIELDS = ["phone", "hours", "address", "helpsWith", "eligibility"] as const;
export type PartnerField = (typeof PARTNER_FIELDS)[number];

export const PartnerUpdateInput = z
  .object({
    listingId: z.string().regex(/^[a-z0-9-]+$/),
    token: z.string().min(10).max(100),
    allCorrect: z.boolean(),
    /** The correct value for each detail that needs to change. */
    changes: z.partialRecord(z.enum(PARTNER_FIELDS), z.string().trim().max(500)).default({}),
    acceptingClients: z.enum(["yes", "no", "waitlist", "unknown"]).default("unknown"),
    /** A role, not a name: "intake coordinator". */
    contactRole: z.string().trim().max(80).optional().or(z.literal("")),
  })
  .refine((u) => u.allCorrect || Object.values(u.changes).some((v) => v && v.length > 0) || u.acceptingClients !== "unknown", {
    message: "Tell us what needs to change, or confirm that everything is correct.",
  });

export type PartnerUpdateInput = z.infer<typeof PartnerUpdateInput>;

export type PartnerUpdate = Omit<PartnerUpdateInput, "token"> & { id: string; date: string; createdAt: string };

const FIELD_TO_CORRECTION: Record<PartnerField, CorrectionInput["field"]> = {
  phone: "phone",
  hours: "hours",
  address: "address",
  helpsWith: "issue_areas",
  eligibility: "eligibility",
};

/**
 * "Everything is correct" counts as a check by the organization itself.
 * Any change goes to the data steward as a correction instead; a changed phone
 * number or address pauses the listing, as every such report does, so
 * residents aren't sent to the old one.
 */
export function recordPartnerUpdate(input: PartnerUpdateInput, now = new Date()) {
  // The token proves the link was valid; it's never stored.
  const { token: _token, ...rest } = input;
  void _token;
  const changed = PARTNER_FIELDS.filter((f) => rest.changes[f]);
  const record: PartnerUpdate = {
    ...rest,
    allCorrect: rest.allCorrect && changed.length === 0,
    id: randomUUID(),
    date: nycDate(now),
    createdAt: now.toISOString(),
  };
  const corrections: CorrectionInput[] = changed.map((f) => ({
    listingId: rest.listingId,
    reporterType: "organization",
    field: FIELD_TO_CORRECTION[f],
    note: `From the organization${rest.contactRole ? ` (${rest.contactRole})` : ""}: ${f} should be: ${rest.changes[f]}`,
  }));
  return { record, corrections };
}

export function applyPartnerUpdates(listings: Listing[], updates: PartnerUpdate[]): Listing[] {
  if (updates.length === 0) return listings;
  return listings.map((l) => {
    const mine = updates.filter((u) => u.listingId === l.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    if (mine.length === 0) return l;
    const latestAnswer = [...mine].reverse().find((u) => u.acceptingClients !== "unknown");
    return {
      ...l,
      verifications: [
        ...l.verifications,
        ...mine
          .filter((u) => u.allCorrect)
          .map((u) => ({ date: u.date, method: "partner_form" as const, by: "organization", note: u.contactRole || undefined })),
      ],
      acceptingClients: latestAnswer ? (latestAnswer.acceptingClients as "yes" | "no" | "waitlist") : l.acceptingClients,
    };
  });
}

export const partnerUpdates = JsonlFile.at<PartnerUpdate>("partner-updates.jsonl");
