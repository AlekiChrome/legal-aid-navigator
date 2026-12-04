import { freshness, lastCheck, lastHumanVerification, type Freshness } from "./freshness";
import { describeOpenStatus, openStatus } from "./openNow";
import type { IssueArea, Listing, ListingKind } from "./types";
import type { Lang } from "../i18n/messages";

/** What the website needs to draw a listing card. Safe to send to the browser. */
export type PublicListing = {
  id: string;
  name: string;
  kind: ListingKind;
  summary: string;
  helpsWith: string[];
  eligibility?: string;
  languages: string[];
  phone: string;
  telHref: string;
  address?: string;
  mapsHref?: string;
  hours?: string;
  /** e.g. "Open now · closes 5pm" or "Closed · opens Monday at 9am" */
  openNow?: { open: boolean; label: string };
  issueAreas: IssueArea[];
  status: Exclude<Freshness, "paused">;
  checkedOn?: string;
  /** Who did the last human check: a phone call by a verifier, or the organization itself. */
  checkedBy?: "phone" | "organization";
  acceptingClients?: "yes" | "no" | "waitlist";
  sources: { label: string; url: string; host: string }[];
};

export function toPublic(listing: Listing, lang: Lang, now = new Date()): PublicListing {
  const human = lastHumanVerification(listing);
  const check = human ?? lastCheck(listing);
  const status = freshness(listing, now);
  return {
    id: listing.id,
    name: listing.name,
    kind: listing.kind,
    summary: listing.summary[lang],
    helpsWith: listing.helpsWith[lang],
    eligibility: listing.eligibility?.[lang],
    languages: listing.languages.map((l) => (lang === "es" && l === "Any language" ? "Cualquier idioma" : l)),
    phone: listing.phone,
    telHref: `tel:${listing.phone.replace(/[^\d+]/g, "")}`,
    address: listing.address,
    mapsHref: listing.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.address)}`
      : undefined,
    hours: listing.hours?.[lang],
    openNow: (() => {
      const s = openStatus(listing.schedule, now);
      return s ? { open: s.state === "open", label: describeOpenStatus(s, lang) } : undefined;
    })(),
    issueAreas: listing.issueAreas,
    status: status === "paused" ? "unverified" : status,
    checkedOn: check?.date,
    checkedBy: human ? (human.method === "partner_form" ? "organization" : "phone") : undefined,
    acceptingClients: listing.acceptingClients,
    sources: listing.sources.map((s) => ({ ...s, host: new URL(s.url).hostname.replace(/^www\./, "") })),
  };
}
