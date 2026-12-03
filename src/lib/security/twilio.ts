import twilio from "twilio";

/**
 * Checks the X-Twilio-Signature header with Twilio's own validator, as their
 * webhook security guide recommends, so requests that didn't come from Twilio
 * are rejected before any message is processed.
 */
export function isValidTwilioSignature(
  authToken: string,
  signature: string | null,
  url: string,
  params: Record<string, string>,
): boolean {
  if (!signature) return false;
  return twilio.validateRequest(authToken, signature, url, params);
}

export function escapeXml(s: string): string {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
}

export function toTwiml(replies: string[]): string {
  const body = replies.map((r) => `<Message>${escapeXml(r)}</Message>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`;
}
