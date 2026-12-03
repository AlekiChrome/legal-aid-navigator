import { describe, expect, it } from "vitest";
import { ALL_LISTINGS } from "@/lib/directory/repository";
import { CorrectionInput, toCorrection } from "@/lib/store/corrections";

describe("seed directory", () => {
  it("parses, has unique ids, and cites a source for every listing", () => {
    const ids = ALL_LISTINGS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of ALL_LISTINGS) expect(l.sources.length).toBeGreaterThan(0);
  });

  it("explains what every listing helps with, in English and Spanish", () => {
    for (const l of ALL_LISTINGS) {
      expect(l.summary.es, l.id).toBeTruthy();
      expect(l.helpsWith.en.length, l.id).toBeGreaterThan(0);
      expect(l.helpsWith.es.length, l.id).toBe(l.helpsWith.en.length);
    }
  });

  it("keeps employment help in Work & jobs only", () => {
    const elu = ALL_LISTINGS.find((l) => l.id === "legal-aid-society-employment")!;
    expect(elu.issueAreas).toEqual(["work"]);
    expect(elu.address).toBeUndefined(); // phone-only; no directions to the Manhattan HQ
  });

  it("uses Access Justice Brooklyn's current address", () => {
    const ajb = ALL_LISTINGS.find((l) => l.id === "access-justice-brooklyn")!;
    expect(ajb.address).toContain("203 Jay Street");
    expect(ajb.issueAreas).toEqual(["debt"]);
  });

  it("shows Legal Hand Brownsville only to 11212, with no walk-in address", async () => {
    const { search } = await import("@/lib/directory/repository");
    const lh = ALL_LISTINGS.find((l) => l.id === "legal-hand-brownsville")!;
    expect(lh.address).toBeUndefined();
    const ids = (zip?: string) => search(ALL_LISTINGS, { issue: "housing", zip, showUnverified: true }).map((l) => l.id);
    expect(ids("11212")).toContain("legal-hand-brownsville");
    expect(ids("11226")).not.toContain("legal-hand-brownsville");
    expect(ids(undefined)).not.toContain("legal-hand-brownsville");
  });

  it("records today's check of every listing against an official or organization page", () => {
    for (const l of ALL_LISTINGS) expect(l.verifications.some((v) => v.method === "official_page"), l.id).toBe(true);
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

describe("ranking", () => {
  it("puts places that focus on a problem ahead of places that also cover it", async () => {
    const { search } = await import("@/lib/directory/repository");
    const work = search(ALL_LISTINGS, { issue: "work", zip: "11226", showUnverified: true }).map((l) => l.id);
    expect(work[0]).toBe("legal-aid-society-employment");
    expect(work.indexOf("catholic-migration-services-brooklyn")).toBeGreaterThan(0);
  });
});
