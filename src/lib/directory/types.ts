import { z } from "zod";

export const ISSUE_AREAS = ["housing", "benefits", "debt_jobs", "immigration"] as const;
export type IssueArea = (typeof ISSUE_AREAS)[number];

export const VerificationMethod = z.enum(["phone_call", "partner_form", "official_page", "directory_import"]);

export const VerificationSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  method: VerificationMethod,
  by: z.string(),
  note: z.string().optional(),
});

export const ListingSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  kind: z.enum(["legal_aid", "intake_line", "info_center", "city_service"]),
  issueAreas: z.array(z.enum(ISSUE_AREAS)).min(1),
  summary: z.record(z.string(), z.string()), // language code -> one-line description
  phone: z.string(),
  address: z.string().optional(),
  hours: z.string().optional(),
  languages: z.array(z.string()).default([]),
  /** Brooklyn ZIP codes served; empty means all of Brooklyn (or citywide). */
  zipCodes: z.array(z.string()).default([]),
  citywide: z.boolean().default(false),
  eligibility: z.string().optional(),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
  verifications: z.array(VerificationSchema),
  /** A partner or steward can pause a listing while a reported problem is checked. */
  paused: z.boolean().default(false),
  openQuestions: z.array(z.string()).default([]),
});

export type Listing = z.infer<typeof ListingSchema>;
export type Verification = z.infer<typeof VerificationSchema>;
