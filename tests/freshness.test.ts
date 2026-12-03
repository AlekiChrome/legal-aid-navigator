import { describe, expect, it } from "vitest";
import { dueForCheck, freshness, isShowable } from "@/lib/directory/freshness";
import { listing, NOW } from "./fixtures";

describe("freshness", () => {
  it("is fresh within 45 days of a phone check", () => {
    expect(freshness(listing(), NOW)).toBe("fresh");
  });

  it("is aging between 46 and 90 days", () => {
    const l = listing({ verifications: [{ date: "2026-09-20", method: "phone_call", by: "v" }] });
    expect(freshness(l, NOW)).toBe("aging");
    expect(isShowable(l, { now: NOW })).toBe(true);
  });

  it("hides listings older than 90 days", () => {
    const l = listing({ verifications: [{ date: "2026-08-01", method: "partner_form", by: "org" }] });
    expect(freshness(l, NOW)).toBe("unverified");
    expect(isShowable(l, { now: NOW })).toBe(false);
  });

  it("does not count a directory import as verification", () => {
    const l = listing({ verifications: [{ date: "2026-12-03", method: "directory_import", by: "seed" }] });
    expect(freshness(l, NOW)).toBe("unverified");
    expect(isShowable(l, { now: NOW })).toBe(false);
    expect(isShowable(l, { now: NOW, showUnverified: true })).toBe(true);
  });

  it("never shows a paused listing, even in development", () => {
    const l = listing({ paused: true });
    expect(isShowable(l, { now: NOW, showUnverified: true })).toBe(false);
  });

  it("flags listings coming due for a phone check", () => {
    const due = listing({ id: "due", verifications: [{ date: "2026-10-25", method: "phone_call", by: "v" }] });
    expect(dueForCheck([listing(), due], NOW).map((l) => l.id)).toEqual(["due"]);
  });
});
