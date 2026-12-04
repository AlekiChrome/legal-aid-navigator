import { freshness, lastCheck, lastHumanVerification } from "../directory/freshness";
import { describeOpenStatus, openStatus } from "../directory/openNow";
import type { Listing } from "../directory/types";
import { formatDate, MESSAGES, type Lang } from "../i18n/messages";

/**
 * One listing as a single text message: what kind of help it is, what they
 * help with, who qualifies, how to reach them, and the source and date.
 */
export function formatListing(listing: Listing, lang: Lang, n: number, now?: Date): string {
  const m = MESSAGES[lang];
  const human = lastHumanVerification(listing);
  const check = human ?? lastCheck(listing);
  const status = freshness(listing, now);

  const lines = [
    `${n}. ${listing.name}`,
    `(${m.kinds[listing.kind]})`,
    `${m.helpsWith}: ${listing.helpsWith[lang].join("; ")}`,
  ];
  if (listing.eligibility) lines.push(`${m.who}: ${listing.eligibility[lang]}`);
  lines.push(`${m.callLabel}: ${listing.phone}`);
  if (listing.hours) lines.push(`${m.hours}: ${listing.hours[lang]}`);
  const open = openStatus(listing.schedule, now ?? new Date());
  if (open) lines.push(describeOpenStatus(open, lang));
  if (listing.address) lines.push(listing.address);
  lines.push(`${m.source}: ${hostOf(listing.sources[0].url)}`);
  if (check) {
    const date = formatDate(check.date, lang);
    lines.push(!human ? m.checkedPage(date) : human.method === "partner_form" ? m.checkedOrg(date) : m.checkedPhone(date));
  }
  if (status === "aging") lines.push(`(${m.agingWarning})`);
  if (listing.acceptingClients === "no") lines.push(`(${m.notAccepting})`);
  if (listing.acceptingClients === "waitlist") lines.push(`(${m.waitlist})`);
  return lines.join("\n");
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
