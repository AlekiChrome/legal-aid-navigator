import rawListings from "../../../data/listings.json";
import { ListingSchema, type IssueArea, type Listing } from "./types";
import { freshness, isShowable, type Freshness } from "./freshness";
import { isBrooklynZip } from "./zips";

/** Validated once at startup: a malformed listing should fail the build, not reach a resident. */
export const ALL_LISTINGS: Listing[] = ListingSchema.array().parse(rawListings);

export type SearchOptions = {
  issue: IssueArea;
  zip?: string;
  now?: Date;
  showUnverified?: boolean;
};

const FRESH_RANK: Record<Freshness, number> = { fresh: 0, aging: 1, unverified: 2, paused: 3 };
// Free lawyers first, then official hotlines, then information-only centers.
const KIND_RANK: Record<Listing["kind"], number> = { legal_aid: 0, hotline: 1, info_center: 2 };

export function search(listings: Listing[], opts: SearchOptions): Listing[] {
  const now = opts.now ?? new Date();
  const zipKnown = opts.zip && isBrooklynZip(opts.zip);

  return listings
    .filter((l) => l.issueAreas.includes(opts.issue))
    .filter((l) => isShowable(l, { now, showUnverified: opts.showUnverified }))
    // A place limited to certain ZIP codes is shown only to people who gave one of them.
    .filter((l) => l.zipCodes.length === 0 || (zipKnown && l.zipCodes.includes(opts.zip!)))
    .sort(
      (a, b) =>
        FRESH_RANK[freshness(a, now)] - FRESH_RANK[freshness(b, now)] ||
        // Places that told us they aren't taking new clients go last, still shown with that warning.
        Number(a.acceptingClients === "no") - Number(b.acceptingClients === "no") ||
        // A listing's issueAreas are in order of focus, so places whose main work is this problem come first.
        a.issueAreas.indexOf(opts.issue) - b.issueAreas.indexOf(opts.issue) ||
        KIND_RANK[a.kind] - KIND_RANK[b.kind] ||
        a.name.localeCompare(b.name),
    );
}

export function findListing(id: string): Listing | undefined {
  return ALL_LISTINGS.find((l) => l.id === id);
}

/**
 * Applies open reports that pause a listing (wrong phone, wrong address,
 * closed). The listing stays hidden until the data steward re-checks it and
 * resolves the report.
 */
export function withOpenPauses(
  listings: Listing[],
  reports: { listingId: string; status: string; pausesListing: boolean }[],
): Listing[] {
  const paused = new Set(reports.filter((r) => r.status === "open" && r.pausesListing).map((r) => r.listingId));
  if (paused.size === 0) return listings;
  return listings.map((l) => (paused.has(l.id) ? { ...l, paused: true } : l));
}
