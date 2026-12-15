/**
 * Pilot mode (PILOT_MODE=true) lets the live site show listings that were
 * checked against the organization's official page but not yet by phone,
 * with a banner saying so on every page. Leave it off once partners and
 * verifiers have phone-checked the directory.
 */
export function pilotMode(): boolean {
  return process.env.PILOT_MODE === "true";
}

/** Listings not yet phone-checked can be shown in pilot mode, or locally for testing. */
export function showUnverified(): boolean {
  if (pilotMode()) return true;
  return process.env.NODE_ENV !== "production" && process.env.SHOW_UNVERIFIED === "true";
}
