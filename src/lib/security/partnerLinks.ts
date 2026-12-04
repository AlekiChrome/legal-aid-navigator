import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Private update links for partner organizations. Each link carries a code
 * made from the listing id and PARTNER_LINK_SECRET, so links can't be guessed
 * and one organization's link can't open another's listing. Changing the
 * secret retires every old link at once.
 */
function secret(env = process.env): string | undefined {
  if (env.PARTNER_LINK_SECRET) return env.PARTNER_LINK_SECRET;
  return env.NODE_ENV === "production" ? undefined : "dev-only-partner-secret";
}

export function partnerToken(listingId: string, env = process.env): string | undefined {
  const s = secret(env);
  if (!s) return undefined;
  return createHmac("sha256", s).update(`partner:${listingId}`).digest("base64url").slice(0, 32);
}

export function isValidPartnerToken(listingId: string, token: string | null | undefined, env = process.env): boolean {
  const expected = partnerToken(listingId, env);
  if (!expected || !token || token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export function partnerLink(baseUrl: string, listingId: string, env = process.env): string | undefined {
  const t = partnerToken(listingId, env);
  return t ? `${baseUrl.replace(/\/$/, "")}/partner/${listingId}?t=${t}` : undefined;
}
