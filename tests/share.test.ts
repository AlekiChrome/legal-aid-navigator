import { describe, expect, it } from "vitest";
import { toPublic as present } from "@/lib/directory/present";
import { shareText, smsHref } from "@/lib/share/results";
import { listing, NOW } from "./fixtures";

const l = present(
  listing({
    id: "a",
    name: "Alpha Housing Law",
    phone: "(718) 555-0100",
    address: "1 Main St, Brooklyn, NY 11201",
    hours: { en: "Mon–Fri 9am–5pm", es: "Lun–vie 9am–5pm", zh: "周一至周五 上午9点至下午5点" },
  }),
  "en",
  NOW,
);

describe("sharing results", () => {
  it("lists each place with phone, hours, address, source and date", () => {
    const text = shareText([l], "Housing", "en", "https://example.org");
    expect(text).toContain("Free legal help in Brooklyn: Housing");
    expect(text).toContain("1. Alpha Housing Law");
    expect(text).toContain("Call now: (718) 555-0100");
    expect(text).toContain("Hours: Mon–Fri 9am–5pm");
    expect(text).toContain("1 Main St, Brooklyn, NY 11201");
    expect(text).toMatch(/checked /);
    expect(text).toContain("In danger? Call 911");
    expect(text.trim().endsWith("https://example.org")).toBe(true);
  });

  it("works in Chinese with full-width punctuation", () => {
    const zh = present(listing({ id: "a", name: "Alpha Housing Law", phone: "(718) 555-0100" }), "zh", NOW);
    const text = shareText([zh], "住房", "zh");
    expect(text).toContain("布鲁克林免费法律帮助：住房");
    expect(text).toContain("立即拨打：(718) 555-0100");
  });

  it("opens a text message to no one in particular", () => {
    expect(smsHref("Hi & bye")).toBe("sms:?&body=Hi%20%26%20bye");
  });
});
