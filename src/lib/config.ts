/** Unverified listings may be shown only outside production, for testing. */
export function showUnverified(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.SHOW_UNVERIFIED === "true";
}
