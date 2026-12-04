import { describe, expect, it } from "vitest";
import { INITIAL_STATE, respond, type State } from "@/lib/conversation/engine";
import { listing, NOW } from "./fixtures";

const listings = [
  listing({ id: "a", name: "Alpha Housing Law", kind: "legal_aid" }),
  listing({ id: "b", name: "Beta Tenant Line", kind: "hotline", citywide: true }),
  listing({ id: "c", name: "Gamma Housing", verifications: [{ date: "2026-10-01", method: "phone_call", by: "v" }] }),
  listing({ id: "d", name: "Delta Housing" }),
  listing({ id: "x", name: "Unverified Org", verifications: [{ date: "2026-12-01", method: "directory_import", by: "seed" }] }),
  listing({ id: "i", name: "Immigration Help", issueAreas: ["immigration"] }),
];
const opts = { listings, now: NOW };

function run(messages: string[], start: State = INITIAL_STATE) {
  let state = start;
  const all: string[][] = [];
  for (const msg of messages) {
    const turn = respond(state, msg, opts);
    state = turn.state;
    all.push(turn.replies);
  }
  return { state, all, last: all.at(-1)!.join("\n") };
}

describe("conversation engine", () => {
  it("asks for a language first", () => {
    expect(run(["hi"]).last).toContain("Reply 1 for English");
  });

  it("goes straight to Spanish when someone texts HOLA", () => {
    const { state, last } = run(["hola"]);
    expect(state.lang).toBe("es");
    expect(last).toContain("no un abogado");
  });

  it("always checks safety before anything else", () => {
    const { state, last } = run(["menu", "1"]);
    expect(state.step).toBe("safety");
    expect(last).toContain("in danger");
  });

  it("sends 911 guidance when someone is in danger", () => {
    expect(run(["menu", "1", "1"]).last).toContain("911");
  });

  it("sends the Right to Counsel line when court is within 2 days", () => {
    expect(run(["menu", "1", "2"]).last).toContain("(718) 557-1379");
  });

  it("returns up to 3 verified listings, free lawyers before hotlines, then pages with MORE", () => {
    const { all, state } = run(["menu", "1", "3", "1", "11226"]);
    const results = all.at(-1)!.join("\n");
    expect(results).toContain("1. Alpha Housing Law");
    expect(results).toContain("(Free lawyers)");
    expect(results).toContain("Helps with: Eviction cases");
    expect(results).toContain("Phone-checked");
    expect(results).not.toContain("Unverified Org");
    expect(state.shown).toBe(3);

    const more = respond(state, "more", opts).replies.join("\n");
    expect(more).toContain("4. Gamma Housing"); // the aging listing sorts last
    expect(more).toContain("May be out of date");
  });

  it("every result includes a source and a checked date", () => {
    const { all } = run(["menu", "1", "3", "1", "skip"]);
    for (const reply of all.at(-1)!.slice(1, -1)) {
      expect(reply).toMatch(/Source: example\.org/);
      expect(reply).toMatch(/Phone-checked (Nov|Oct) \d+, 2026/);
    }
  });

  it("is honest when there's nothing verified", () => {
    const only = { listings: [listings[4]], now: NOW };
    let state = INITIAL_STATE;
    for (const m of ["menu", "1", "3", "1"]) state = respond(state, m, only).state;
    expect(respond(state, "skip", only).replies.join(" ")).toContain("won't guess");
  });

  it("explains out-of-scope requests instead of guessing", () => {
    expect(run(["menu", "1", "3", "6"]).last).toContain("311");
  });

  it("keeps work and debt as separate menu choices", () => {
    expect(run(["menu", "1", "3", "3"]).state.issue).toBe("work");
    expect(run(["menu", "1", "3", "4"]).state.issue).toBe("debt");
  });

  it("accepts free text in place of the menu", () => {
    const { state } = run(["menu", "1", "3", "my landlord changed the locks"]);
    expect(state.issue).toBe("housing");
    expect(state.step).toBe("zip");
  });

  it("notes when a ZIP isn't in Brooklyn", () => {
    expect(run(["menu", "1", "3", "1", "10027"]).all.at(-1)![0]).toContain("isn't in Brooklyn");
  });

  it("CALL repeats the numbers already sent", () => {
    const { state } = run(["menu", "1", "3", "5", "skip"]);
    expect(respond(state, "call", opts).replies[0]).toContain("Immigration Help: (555) 010-0000");
  });

  it("STOP ends the session and keeps nothing but the language", () => {
    const { state, last } = run(["menu", "1", "3", "1", "stop"]);
    expect(state).toEqual({ step: "stopped", shown: 0, sentIds: [], lang: "en" });
    expect(last).toContain("unsubscribed");
  });
});

describe("READY keyword", () => {
  it("texts what to have ready for the chosen problem", () => {
    const { state } = run(["menu", "1", "3", "4", "skip"]);
    const reply = respond(state, "ready", opts).replies[0];
    expect(reply).toContain("What to have ready when you call");
    expect(reply).toContain("summons and complaint");
  });

  it("works in Spanish with LISTO", () => {
    const { state } = run(["hola", "3", "1", "skip"]);
    expect(respond(state, "listo", opts).replies[0]).toContain("Qué tener listo");
  });
});
