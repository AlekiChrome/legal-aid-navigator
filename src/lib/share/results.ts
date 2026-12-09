import type { PublicListing } from "../directory/present";
import { formatDate, PUNCT, type Lang } from "../i18n/messages";
import { UI } from "../i18n/ui";

/**
 * The results as plain text, for the phone's share sheet, a text message to
 * yourself, or the clipboard. It's built on the person's device from what's
 * already on screen; nothing is sent to us.
 */
export function shareText(listings: PublicListing[], issueLabel: string, lang: Lang, pageUrl?: string): string {
  const t = UI[lang];
  const p = PUNCT[lang];
  const lines = [t.shareTitle(issueLabel), ""];
  listings.forEach((l, i) => {
    lines.push(`${i + 1}. ${l.name}`);
    lines.push(`${t.callNow}${p.colon}${l.phone}`);
    if (l.hours) lines.push(`${t.hours}${p.colon}${l.hours}`);
    if (l.address) lines.push(l.address);
    const source = l.sources[0]?.host;
    if (source && l.checkedOn) lines.push(t.checkedFrom(source, formatDate(l.checkedOn, lang)));
    lines.push("");
  });
  lines.push(t.referralNote, t.shareFooter);
  if (pageUrl) lines.push(pageUrl);
  return lines.join("\n");
}

/** A link that opens the phone's messaging app with the list typed in, addressed to no one. */
export function smsHref(text: string): string {
  return `sms:?&body=${encodeURIComponent(text)}`;
}
