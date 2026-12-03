import { createHmac } from "node:crypto";

/**
 * Turns a phone number (or a web session id) into an opaque key. We never
 * store the raw number. Rotating SESSION_HASH_SECRET monthly cuts the link
 * between old and new sessions entirely.
 */
export function hashIdentifier(raw: string, secret = process.env.SESSION_HASH_SECRET): string {
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_HASH_SECRET is required in production");
    secret = "dev-only-secret";
  }
  const normalized = raw.replace(/^whatsapp:/, "").replace(/[^\d+a-zA-Z-]/g, "");
  return createHmac("sha256", secret).update(normalized).digest("hex");
}
