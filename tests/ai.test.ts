import { describe, expect, it, vi } from "vitest";
import { createUnderstand, redact, type Understanding } from "@/lib/ai/understand";
import { INITIAL_STATE, respond, type State } from "@/lib/conversation/engine";
import { detectUrgency, guessLanguage, isNoAnswer } from "@/lib/conversation/safety";
import { listing, NOW } from "./fixtures";

const listings = [
  listing({ id: "a", name: "Alpha Housing Law", kind: "legal_aid" }),
  listing({ id: "b", name: "Beta Tenant Line", kind: "hotline", citywide: true }),
  listing({ id: "i", name: "Immigration Help", issueAreas: ["immigration"] }),
];

const label = (u: Partial<Understanding>): Understanding => ({
  language: null,
  issue: null,
  zip: null,
  urgency: "unknown",
  intent: "unclear",
  ...u,
});

/** Runs a conversation where each message comes with the labels the AI would give it. */
function run(turns: [string, Understanding | null][], start: State = INITIAL_STATE) {
  let state = start;
  const all: string[][] = [];
  for (const [msg, understanding] of turns) {
    const turn = respond(state, msg, { listings, now: NOW, understanding });
    state = turn.state;
    all.push(turn.replies);
  }
  return { state, all, last: all.at(-1)!.join("\n") };
}

function apiReturning(input: unknown, ok = true) {
  return vi.fn(async () =>
    new Response(JSON.stringify({ content: [{ type: "tool_use", name: "record_labels", input }] }), {
      status: ok ? 200 : 500,
    }),
  ) as unknown as typeof fetch;
}

describe("AI understanding", () => {
  it("returns labels that fit the schema", async () => {
    const understand = createUnderstand({
      apiKey: "test",
      fetchImpl: apiReturning({ language: "es", issue: "housing", zip: "11226", urgency: "unknown", intent: "describe_problem" }),
    });
    expect(await understand("mi casero cambió la cerradura, 11226")).toMatchObject({ language: "es", issue: "housing", zip: "11226" });
  });

  it("throws away anything outside the schema, so the menus take over", async () => {
    const bad = createUnderstand({
      apiKey: "test",
      fetchImpl: apiReturning({ language: "en", issue: "housing", zip: null, urgency: "none", intent: "write_a_reply", reply: "You should sue." }),
    });
    expect(await bad("hi")).toBeNull();
  });

  it("does nothing without an API key, and survives errors", async () => {
    const fetchImpl = apiReturning({});
    expect(await createUnderstand({ fetchImpl })("my landlord")).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(await createUnderstand({ apiKey: "test", fetchImpl: apiReturning({}, false) })("x")).toBeNull();
    const throwing = vi.fn(async () => {
      throw new Error("timeout");
    }) as unknown as typeof fetch;
    expect(await createUnderstand({ apiKey: "test", fetchImpl: throwing })("x")).toBeNull();
  });

  it("removes phone numbers, emails, case numbers and street numbers before sending", () => {
    const out = redact("Call me at (718) 555-0100 or jo@mail.com. Case 2026123456. I live at 245 Linden Blvd, 11226");
    expect(out).not.toMatch(/555|jo@|2026123456|245/);
    expect(out).toContain("11226");
  });
});

describe("safety rules in code", () => {
  it("spots danger and court dates in English and Spanish", () => {
    expect(detectUrgency("my landlord threatened to hurt me")).toBe("danger");
    expect(detectUrgency("tengo corte mañana")).toBe("court_soon");
    expect(detectUrgency("my housing court date is tomorrow")).toBe("court_soon");
    expect(detectUrgency("my landlord won't fix the heat")).toBeUndefined();
  });

  it("understands plain no answers and guesses Spanish", () => {
    expect(isNoAnswer("Nope.")).toBe(true);
    expect(isNoAnswer("nadie")).toBe(true);
    expect(guessLanguage("necesito ayuda con mi casero")).toBe("es");
    expect(guessLanguage("my boss didn't pay me")).toBe("en");
  });
});

describe("conversation with AI labels", () => {
  it("lets someone describe everything in one text, and still asks the safety question first", () => {
    const { state, last, all } = run([
      ["my landlord changed the locks, I'm in 11226", label({ language: "en", issue: "housing", zip: "11226", intent: "describe_problem" })],
      ["no", label({ language: "en", urgency: "none", intent: "answer_safety_no" })],
    ]);
    expect(all[0].join("\n")).toContain("in danger");
    expect(state.step).toBe("results");
    expect(last).toContain("Alpha Housing Law");
  });

  it("answers in Spanish when someone writes in Spanish", () => {
    const { state, last } = run([
      ["me quieren desalojar", label({ language: "es", issue: "housing", intent: "describe_problem" })],
    ]);
    expect(state.lang).toBe("es");
    expect(last).toContain("peligro");
  });

  it("puts safety first even if the AI misses it", () => {
    const { last } = run([["he hit me and I need to leave my apartment", label({ language: "en", issue: "housing", urgency: "none" })]]);
    expect(last).toContain("call 911");
  });

  it("adds the court warning when the AI spots urgency the rules missed", () => {
    const { last } = run(
      [["my case is on thursday and it's wednesday", label({ urgency: "court_soon", issue: "housing" })]],
      { ...INITIAL_STATE, step: "issue", lang: "en" },
    );
    expect(last).toContain("Right to Counsel");
  });

  it("answers follow-ups like who's open now, what to bring and talking to a person", () => {
    const start: State = { ...INITIAL_STATE, step: "issue", lang: "en" };
    const { all } = run(
      [
        ["housing", label({ issue: "housing" })],
        ["11226", null],
        ["which of these are open right now?", label({ intent: "open_now" })],
        ["what should I bring", label({ intent: "what_to_bring" })],
        ["can I talk to a real person", label({ intent: "talk_to_person" })],
      ],
      start,
    );
    expect(all[2].join("\n")).toContain("Right now (New York time)");
    expect(all[2].join("\n")).toContain("Alpha Housing Law:");
    expect(all[3].join("\n")).toContain("What to have ready");
    expect(all[4].join("\n")).toContain("311");
  });

  it("switches topics and reuses the ZIP already given", () => {
    const start: State = { ...INITIAL_STATE, step: "issue", lang: "en" };
    const { state, last } = run(
      [
        ["1", null],
        ["11226", null],
        ["what about my immigration case?", label({ issue: "immigration", intent: "describe_problem" })],
      ],
      start,
    );
    expect(state.issue).toBe("immigration");
    expect(last).toContain("Immigration Help");
  });

  it("points other languages to 311 interpreters", () => {
    expect(run([["我需要帮助", label({ language: "other" })]]).last).toContain("interpreter");
  });

  it("never treats an AI guess as STOP", () => {
    const { state } = run(
      [["stop my eviction", label({ issue: "housing", intent: "describe_problem" })]],
      { ...INITIAL_STATE, step: "issue", lang: "en" },
    );
    expect(state.step).toBe("zip");
  });

  it("works the same with the AI off", () => {
    const { state, last } = run([
      ["my landlord wants to evict me", null],
      ["3", null],
      ["11226", null],
    ]);
    expect(state.step).toBe("results");
    expect(last).toContain("Alpha Housing Law");
  });
});

describe("when the AI is used", () => {
  it("skips menu numbers, keywords and bare ZIPs, and uses it for sentences", async () => {
    const { needsUnderstanding } = await import("@/lib/conversation/handle");
    for (const t of ["1", "MENU", "stop", "11226", "hola", "Nope."]) expect(needsUnderstanding(t)).toBe(false);
    expect(needsUnderstanding("my boss hasn't paid me in 3 weeks")).toBe(true);
  });
});
