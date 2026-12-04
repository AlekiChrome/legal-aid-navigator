import { z } from "zod";

/** The problem types a resident can pick. Each listing is tagged only with the ones its sources confirm. */
export const ISSUE_AREAS = ["housing", "benefits", "work", "debt", "immigration"] as const;
export type IssueArea = (typeof ISSUE_AREAS)[number];

/**
 * What kind of help a listing is, shown as a label on every card:
 * - legal_aid: free lawyers
 * - hotline: an official city or court phone line
 * - info_center: legal information and referrals from trained non-lawyers
 */
export const LISTING_KINDS = ["legal_aid", "hotline", "info_center"] as const;
export type ListingKind = (typeof LISTING_KINDS)[number];

export const VerificationMethod = z.enum(["phone_call", "partner_form", "official_page", "directory_import"]);

export const VerificationSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  method: VerificationMethod,
  by: z.string(),
  note: z.string().optional(),
});

const Localized = z.object({ en: z.string(), es: z.string(), zh: z.string() });
const LocalizedList = z.object({ en: z.array(z.string()).min(1), es: z.array(z.string()).min(1), zh: z.array(z.string()).min(1) });

export const ListingSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string(),
    kind: z.enum(LISTING_KINDS),
    /** In order of focus: the first is what this place mainly does. */
    issueAreas: z.array(z.enum(ISSUE_AREAS)).min(1),
    summary: Localized,
    /** Plain-language list of what this place actually helps with, from its sources. */
    helpsWith: LocalizedList,
    /** Who can get help: residency, income, referral rules. */
    eligibility: Localized.optional(),
    phone: z.string(),
    /** Only for places people can visit. Leave out for phone-only or virtual services. */
    address: z.string().optional(),
    hours: Localized.optional(),
    /** Regular hours in a form the app can read, for "Open now". days: 0 = Sunday … 6 = Saturday; times "HH:MM" New York time. */
    schedule: z
      .array(z.object({ days: z.array(z.number().int().min(0).max(6)).min(1), open: z.string().regex(/^\d{2}:\d{2}$/), close: z.string().regex(/^\d{2}:\d{2}$/) }))
      .optional(),
    languages: z.array(z.string()).default([]),
    /** Set only when a place serves specific ZIP codes; it is then hidden from everyone else. */
    zipCodes: z.array(z.string().regex(/^\d{5}$/)).default([]),
    citywide: z.boolean().default(false),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
    verifications: z.array(VerificationSchema),
    /** A partner or steward can pause a listing while a reported problem is checked. */
    paused: z.boolean().default(false),
    /** From the organization's latest update: whether they're taking new clients. Unset means unknown. */
    acceptingClients: z.enum(["yes", "no", "waitlist"]).optional(),
    openQuestions: z.array(z.string()).default([]),
  })
  .refine((l) => l.helpsWith.en.length === l.helpsWith.es.length, {
    message: "helpsWith must have the same number of items in every language",
  });

export type Listing = z.infer<typeof ListingSchema>;
export type Verification = z.infer<typeof VerificationSchema>;
