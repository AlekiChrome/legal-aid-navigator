/**
 * Brooklyn (Kings County) residential ZIP codes. Brooklyn ZIPs fall in 112xx;
 * we check the range rather than a hardcoded list so a valid code is never
 * rejected, and leave finer matching to each listing's own zipCodes.
 */
export function normalizeZip(input: string): string | undefined {
  const m = input.match(/\b(\d{5})\b/);
  return m?.[1];
}

export function isBrooklynZip(zip: string): boolean {
  const n = Number(zip);
  return Number.isInteger(n) && n >= 11201 && n <= 11256;
}
