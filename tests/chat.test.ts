import { describe, expect, it } from "vitest";
import { linkPhones, quickReplies, splitReply, webText } from "@/lib/chat/parse";
import { allowMessage } from "@/lib/security/rateLimit";
import { MESSAGES } from "@/lib/i18n/messages";

describe("web chat formatting", () => {
  it("turns numbered menu lines into buttons and keeps the question", () => {
    const { text, options } = splitReply(MESSAGES.en.issueMenu);
    expect(text).toBe("What do you need help with?");
    expect(options).toHaveLength(6);
    expect(options[0]).toEqual({ send: "1", label: "Housing (eviction, repairs, landlord)" });
  });

  it("makes phone numbers and 311 tappable", () => {
    const pieces = linkPhones("Call (718) 557-1379 or 311 and ask for free legal help.");
    expect(pieces).toContainEqual({ phone: "(718) 557-1379", tel: "tel:7185571379" });
    expect(pieces).toContainEqual({ phone: "311", tel: "tel:311" });
  });

  it("offers quick replies for the keywords a reply mentions, in its language", () => {
    expect(quickReplies(MESSAGES.en.resultsFooter(true)).map((q) => q.send)).toEqual(["MORE", "READY", "CALL", "MENU"]);
    expect(quickReplies(MESSAGES.es.resultsFooter(false)).map((q) => q.label)).toEqual([
      "Qué tener listo",
      "Números de teléfono",
      "Empezar de nuevo",
    ]);
  });
});

describe("web wording", () => {
  it("drops texting instructions the buttons replace, and keeps everything else", () => {
    expect(webText(MESSAGES.en.resultsFooter(true))).toBe("A referral isn't a promise they can take your case.");
    expect(webText(MESSAGES.en.zipAsk)).toBe("What's your Brooklyn ZIP code?");
    expect(webText(MESSAGES.es.resultsFooter(false))).toBe("Un referido no garantiza que puedan tomar su caso.");
    expect(webText(MESSAGES.en.safety)).toBe(MESSAGES.en.safety);
    expect(quickReplies(MESSAGES.en.zipAsk).map((q) => q.label)).toEqual(["Skip"]);
  });
});

describe("rate limit", () => {
  it("allows a normal conversation and stops floods", async () => {
    const now = 1_000;
    for (let i = 0; i < 3; i++) expect(await allowMessage("visitor", now, 3, null)).toBe(true);
    expect(await allowMessage("visitor", now, 3, null)).toBe(false);
    expect(await allowMessage("visitor", now + 11 * 60 * 1000, 3, null)).toBe(true);
  });
});

describe("landing page video", async () => {
  const { shouldPlayHeroVideo, heroVideoSize } = await import("@/lib/media/heroVideo");
  it("only plays when the device has data and motion to spare", () => {
    expect(shouldPlayHeroVideo({ reducedMotion: false, effectiveType: "4g" })).toBe(true);
    expect(shouldPlayHeroVideo({ reducedMotion: true, effectiveType: "4g" })).toBe(false);
    expect(shouldPlayHeroVideo({ reducedMotion: false, saveData: true })).toBe(false);
    expect(shouldPlayHeroVideo({ reducedMotion: false, effectiveType: "3g" })).toBe(false);
    expect(shouldPlayHeroVideo({ reducedMotion: false })).toBe(true); // browsers that don't report speed
  });
  it("sends phones the smaller file", () => {
    expect(heroVideoSize(390)).toBe("mobile");
    expect(heroVideoSize(1280)).toBe("desktop");
  });
});
