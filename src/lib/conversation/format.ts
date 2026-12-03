import { freshness, lastCheck, lastHumanVerification } from "../directory/freshness";
import type { Listing } from "../directory/types";
import { formatDate, MESSAGES, type Lang } from "../i18n/messages";

/** One listing as a single text message: name, what they do, how to reach them, source and date. */
export function formatListing(listing: Listing, lang: Lang, n: number, now?: Date): string {
  const m = MESSAGES[lang];
  const summary = listing.summary[lang] ?? listing.summary.en;
  const human = lastHumanVerification(listing);
  const check = human ?? lastCheck(listing);
  const status = freshness(listing, now);

  const lines = [`${n}. ${listing.name}`, summary, `${m.callLabel}: ${listing.phone}`];
  if (listing.hours) lines.push(`${m.hours}: ${listing.hours}`);
  if (listing.address) lines.push(listing.address);
  lines.push(`${m.source}: ${hostOf(listing.sources[0].url)}`);
  if (check) {
    const date = formatDate(check.date, lang);
    lines.push(human ? m.checkedPhone(date) : m.checkedPage(date));
  }
  if (status === "aging") lines.push(`(${m.agingWarning})`);
  return lines.join("\n");
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
