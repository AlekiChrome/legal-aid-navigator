import type { Listing } from "@/lib/directory/types";

export const NOW = new Date("2026-12-03T15:00:00Z");

export function listing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: "test-org",
    name: "Test Legal Org",
    kind: "legal_aid",
    issueAreas: ["housing"],
    summary: { en: "Helps tenants.", es: "Ayuda a inquilinos.", zh: "帮助租客。" },
    helpsWith: { en: ["Eviction cases"], es: ["Casos de desalojo"], zh: ["驱逐案件"] },
    phone: "(555) 010-0000",
    languages: [],
    zipCodes: [],
    citywide: false,
    sources: [{ label: "Example", url: "https://example.org/listing" }],
    verifications: [{ date: "2026-11-20", method: "phone_call", by: "verifier" }],
    paused: false,
    openQuestions: [],
    ...overrides,
  };
}
