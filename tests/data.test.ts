import { describe, expect, it } from "vitest";
import { ALL_LISTINGS } from "@/lib/directory/repository";
import { CorrectionInput, toCorrection } from "@/lib/store/corrections";

describe("seed directory", () => {
  it("parses, has unique ids, and cites a source for every listing", () => {
    const ids = ALL_LISTINGS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of ALL_LISTINGS) expect(l.sources.length).toBeGreaterThan(0);
  });

  it("has a Spanish summary for every listing", () => {
    for (const l of ALL_LISTINGS) expect(l.summary.es, l.id).toBeTruthy();
  });
});

describe("corrections", () => {
  it("pauses a listing when the phone number is reported wrong", () => {
    const input = CorrectionInput.parse({ listingId: "camba-legal-housing", reporterType: "resident", field: "phone", note: "Number disconnected" });
    expect(toCorrection(input).pausesListing).toBe(true);
  });

  it("does not pause for an hours update", () => {
    const input = CorrectionInput.parse({ listingId: "camba-legal-housing", reporterType: "organization", field: "hours", note: "Now open Saturdays" });
    expect(toCorrection(input).pausesListing).toBe(false);
  });
});

describe("withOpenPauses", () => {
  it("hides a listing while a pausing report is open, and restores it once resolved", async () => {
    const { withOpenPauses } = await import("@/lib/directory/repository");
    const { isShowable } = await import("@/lib/directory/freshness");
    const base = ALL_LISTINGS.filter((l) => l.id === "camba-legal-housing");
    const open = withOpenPauses(base, [{ listingId: "camba-legal-housing", status: "open", pausesListing: true }]);
    expect(isShowable(open[0], { showUnverified: true })).toBe(false);
    const resolved = withOpenPauses(base, [{ listingId: "camba-legal-housing", status: "resolved", pausesListing: true }]);
    expect(isShowable(resolved[0], { showUnverified: true })).toBe(true);
  });
});
