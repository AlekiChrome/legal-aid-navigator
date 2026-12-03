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
const KIND_RANK: Record<Listing["kind"], number> = { intake_line: 0, legal_aid: 1, info_center: 2, city_service: 3 };

export function search(listings: Listing[], opts: SearchOptions): Listing[] {
  const now = opts.now ?? new Date();
  const zipKnown = opts.zip && isBrooklynZip(opts.zip);

  return listings
    .filter((l) => l.issueAreas.includes(opts.issue))
    .filter((l) => isShowable(l, { now, showUnverified: opts.showUnverified }))
    .filter((l) => !zipKnown || l.citywide || l.zipCodes.length === 0 || l.zipCodes.includes(opts.zip!))
    .sort(
      (a, b) =>
        FRESH_RANK[freshness(a, now)] - FRESH_RANK[freshness(b, now)] ||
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
