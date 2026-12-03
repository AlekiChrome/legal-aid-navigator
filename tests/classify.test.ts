import { describe, expect, it } from "vitest";
import { classifyIssue } from "@/lib/conversation/classify";

describe("classifyIssue", () => {
  it.each([
    ["1", "housing"],
    ["5", "other"],
    ["my landlord is trying to evict me", "housing"],
    ["no tengo calefacción en mi apartamento", "housing"],
    ["me quieren desalojar", "housing"],
    ["tengo miedo de que me deporten", "immigration"],
    ["they cut off my SNAP", "benefits"],
    ["my boss owes me unpaid wages", "debt_jobs"],
    ["I need help with my green card", "immigration"],
  ])("%s -> %s", (input, expected) => {
    expect(classifyIssue(input)).toBe(expected);
  });

  it("does not match 'ice' inside other words", () => {
    expect(classifyIssue("I got a notice about the price")).toBeUndefined();
  });

  it("returns undefined when nothing matches", () => {
    expect(classifyIssue("hmm")).toBeUndefined();
  });
});
