import type { Listing, Verification } from "./types";

/**
 * Freshness rules from the v1 plan:
 * - Only a phone call or a form from the organization counts as "verified".
 * - Verified within 45 days: shown normally.
 * - 46 to 90 days: shown with an "may be out of date" warning.
 * - Older than 90 days, never verified, or paused: hidden from residents.
 * Official pages and directory imports are recorded and cited, but they don't
 * make a listing verified on their own.
 */
export const FRESH_DAYS = 45;
export const HIDE_AFTER_DAYS = 90;

export type Freshness = "fresh" | "aging" | "unverified" | "paused";

const HUMAN_METHODS = new Set<Verification["method"]>(["phone_call", "partner_form"]);

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(date: string): number {
  // Dates are stored as YYYY-MM-DD and treated as UTC midnight so the
  // result doesn't shift with the server's time zone.
  return Date.parse(`${date}T00:00:00Z`);
}

export function daysSince(date: string, now: Date): number {
  return Math.floor((now.getTime() - parseDay(date)) / DAY_MS);
}

export function lastHumanVerification(listing: Listing): Verification | undefined {
  return [...listing.verifications]
    .filter((v) => HUMAN_METHODS.has(v.method))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function lastCheck(listing: Listing): Verification | undefined {
  return [...listing.verifications].sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function freshness(listing: Listing, now: Date = new Date()): Freshness {
  if (listing.paused) return "paused";
  const v = lastHumanVerification(listing);
  if (!v) return "unverified";
  const age = daysSince(v.date, now);
  if (age <= FRESH_DAYS) return "fresh";
  if (age <= HIDE_AFTER_DAYS) return "aging";
  return "unverified";
}

/** Whether a resident should ever see this listing. */
export function isShowable(listing: Listing, opts: { now?: Date; showUnverified?: boolean } = {}): boolean {
  const f = freshness(listing, opts.now);
  if (f === "paused") return false;
  if (f === "unverified") return Boolean(opts.showUnverified);
  return true;
}

/** Listings whose next phone check is due within `withinDays`. */
export function dueForCheck(listings: Listing[], now: Date = new Date(), withinDays = 7): Listing[] {
  return listings.filter((l) => {
    const v = lastHumanVerification(l);
    if (!v) return true;
    return daysSince(v.date, now) >= FRESH_DAYS - withinDays;
  });
}
