import { describe, expect, it } from "vitest";
import { formatListing } from "@/lib/conversation/format";
import { freshness } from "@/lib/directory/freshness";
import { toPublic } from "@/lib/directory/present";
import { search } from "@/lib/directory/repository";
import { isValidPartnerToken, partnerLink, partnerToken } from "@/lib/security/partnerLinks";
import { summarizeFeedback, toFeedback, type Feedback } from "@/lib/store/feedback";
import { applyPartnerUpdates, PartnerUpdateInput, recordPartnerUpdate } from "@/lib/store/partnerUpdates";
import { listing, NOW } from "./fixtures";

const env = { PARTNER_LINK_SECRET: "test-secret", NODE_ENV: "production" } as NodeJS.ProcessEnv;
const unverified = listing({ verifications: [{ date: "2026-12-01", method: "official_page", by: "CAV" }] });
const update = (over: Partial<PartnerUpdateInput> = {}) =>
  PartnerUpdateInput.parse({ listingId: "test-org", token: "x".repeat(32), allCorrect: true, ...over });

describe("partner links", () => {
  it("opens only the listing it was made for", () => {
    const t = partnerToken("test-org", env)!;
    expect(isValidPartnerToken("test-org", t, env)).toBe(true);
    expect(isValidPartnerToken("other-org", t, env)).toBe(false);
    expect(isValidPartnerToken("test-org", "guess" + t.slice(5), env)).toBe(false);
    expect(isValidPartnerToken("test-org", null, env)).toBe(false);
  });

  it("stops working when the secret changes", () => {
    const t = partnerToken("test-org", env)!;
    expect(isValidPartnerToken("test-org", t, { ...env, PARTNER_LINK_SECRET: "rotated" })).toBe(false);
  });

  it("makes no links in production without a secret", () => {
    expect(partnerLink("https://x.org", "test-org", { NODE_ENV: "production" } as NodeJS.ProcessEnv)).toBeUndefined();
  });
});

describe("partner updates", () => {
  it("'Everything is correct' shows as confirmed by the organization", () => {
    const { record, corrections } = recordPartnerUpdate(update(), NOW);
    expect(corrections).toHaveLength(0);
    expect(record).not.toHaveProperty("token");
    const [l] = applyPartnerUpdates([unverified], [record]);
    expect(freshness(l, NOW)).toBe("fresh");
    expect(toPublic(l, "en", NOW).checkedBy).toBe("organization");
    expect(formatListing(l, "en", 1, NOW)).toContain("Confirmed by the organization");
  });

  it("sends changes to the steward instead of confirming", () => {
    const { record, corrections } = recordPartnerUpdate(update({ allCorrect: false, changes: { hours: "Mon–Thu 9–5" }, contactRole: "intake" }), NOW);
    expect(record.allCorrect).toBe(false);
    expect(corrections).toEqual([expect.objectContaining({ reporterType: "organization", field: "hours", note: expect.stringContaining("Mon–Thu 9–5") })]);
    expect(freshness(applyPartnerUpdates([unverified], [record])[0], NOW)).toBe("unverified");
  });

  it("needs either a confirmation or a change", () => {
    expect(PartnerUpdateInput.safeParse({ listingId: "test-org", token: "x".repeat(32), allCorrect: false }).success).toBe(false);
  });

  it("shows when a place isn't taking new clients and moves it to the bottom", () => {
    const busy = recordPartnerUpdate(update({ listingId: "a", acceptingClients: "no" }), NOW).record;
    const listings = applyPartnerUpdates([listing({ id: "a" }), listing({ id: "b" })], [busy]);
    expect(listings[0].acceptingClients).toBe("no");
    expect(search(listings, { issue: "housing", now: NOW }).map((l) => l.id)).toEqual(["b", "a"]);
    expect(formatListing(listings[0], "en", 1, NOW)).toContain("Not taking new clients");
  });
});

describe("was this helpful?", () => {
  it("keeps only the listing, the answer, a reason and the day", () => {
    const f = toFeedback({ listingId: "test-org", helpful: false, reason: "wrong_number" }, NOW);
    expect(Object.keys(f).sort()).toEqual(["date", "helpful", "listingId", "reason"]);
  });

  it("counts answers from the last 90 days", () => {
    const rows: Feedback[] = [
      { listingId: "test-org", helpful: true, date: "2026-11-30" },
      { listingId: "test-org", helpful: false, reason: "wrong_number", date: "2026-11-30" },
      { listingId: "test-org", helpful: false, reason: "no_answer", date: "2026-01-01" }, // too old
      { listingId: "other", helpful: false, reason: "wrong_number", date: "2026-11-30" },
    ];
    expect(summarizeFeedback(rows, "test-org", NOW)).toEqual({
      helpful: 1, notHelpful: 1, reasons: { wrong_number: 1, no_answer: 0, couldnt_help: 0, other: 0 },
    });
  });
});
