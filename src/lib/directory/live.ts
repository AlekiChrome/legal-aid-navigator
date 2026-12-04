import { corrections } from "../store/corrections";
import { applyPartnerUpdates, partnerUpdates } from "../store/partnerUpdates";
import { ALL_LISTINGS, withOpenPauses } from "./repository";

/**
 * The directory as residents should see it right now: confirmations and
 * new-client status from partner organizations applied, and listings with an
 * open problem report paused.
 */
export async function liveListings() {
  const [updates, reports] = await Promise.all([partnerUpdates.list(), corrections.list()]);
  return withOpenPauses(applyPartnerUpdates(ALL_LISTINGS, updates), reports);
}
