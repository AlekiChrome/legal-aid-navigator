import { corrections } from "../store/corrections";
import { ALL_LISTINGS, withOpenPauses } from "./repository";

/** The directory as residents should see it right now, with reported problems paused. */
export async function liveListings() {
  return withOpenPauses(ALL_LISTINGS, await corrections.list());
}
