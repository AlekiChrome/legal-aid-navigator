import { describe, expect, it } from "vitest";
import { hashIdentifier } from "@/lib/security/hash";
import twilio from "twilio";
import { isValidTwilioSignature, toTwiml } from "@/lib/security/twilio";
import { MemorySessionStore, SESSION_TTL_MS } from "@/lib/store/sessions";
import { INITIAL_STATE } from "@/lib/conversation/engine";

describe("hashIdentifier", () => {
  it("is stable, hides the number, and treats SMS and WhatsApp senders alike", () => {
    const a = hashIdentifier("+17185550100", "s");
    expect(a).toBe(hashIdentifier("whatsapp:+17185550100", "s"));
    expect(a).not.toContain("7185550100");
    expect(a).not.toBe(hashIdentifier("+17185550100", "rotated"));
  });
});

describe("Twilio signatures", () => {
  const token = "test-token";
  const url = "https://example.org/api/sms";
  const params = { Body: "1", From: "+17185550100", To: "+17185550199" };
  const good = twilio.getExpectedTwilioSignature(token, url, params);

  it("accepts a correctly signed request", () => {
    expect(isValidTwilioSignature(token, good, url, params)).toBe(true);
  });

  it("rejects a missing, wrong or tampered signature", () => {
    expect(isValidTwilioSignature(token, null, url, params)).toBe(false);
    expect(isValidTwilioSignature(token, "nope", url, params)).toBe(false);
    expect(isValidTwilioSignature(token, good, url, { ...params, Body: "2" })).toBe(false);
  });

  it("escapes replies in TwiML", () => {
    expect(toTwiml(["a & b <c>"])).toContain("<Message>a &amp; b &lt;c&gt;</Message>");
  });
});

describe("MemorySessionStore", () => {
  it("forgets a session after 24 hours", async () => {
    let t = 0;
    const store = new MemorySessionStore(() => t);
    await store.set("k", INITIAL_STATE);
    t = SESSION_TTL_MS - 1;
    expect(await store.get("k")).toBeDefined();
    t = SESSION_TTL_MS;
    expect(await store.get("k")).toBeUndefined();
  });
});
