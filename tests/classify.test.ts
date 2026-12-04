import { describe, expect, it } from "vitest";
import { classifyIssue } from "@/lib/conversation/classify";

describe("classifyIssue", () => {
  it.each([
    ["1", "housing"],
    ["3", "work"],
    ["4", "debt"],
    ["5", "immigration"],
    ["6", "other"],
    ["my landlord is trying to evict me", "housing"],
    ["no tengo calefacción en mi apartamento", "housing"],
    ["me quieren desalojar", "housing"],
    ["tengo miedo de que me deporten", "immigration"],
    ["they cut off my SNAP", "benefits"],
    ["my boss owes me unpaid wages", "work"],
    ["I got fired from my job", "work"],
    ["a debt collector keeps calling me", "debt"],
    ["me despidieron del trabajo", "work"],
    ["tengo una deuda con un cobrador", "debt"],
    ["I need a work permit", "immigration"],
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

describe("welcome search phrases", () => {
  it.each([
    ["my landlord changed the locks", "housing"],
    ["they cut my food stamps", "benefits"],
    ["I wasn't paid overtime", "work"],
  ])("%s -> %s", (input, expected) => {
    expect(classifyIssue(input)).toBe(expected);
  });
});
