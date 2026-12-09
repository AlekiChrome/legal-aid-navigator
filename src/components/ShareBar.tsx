"use client";

import { useEffect, useState } from "react";
import type { PublicListing } from "@/lib/directory/present";
import type { Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";
import { shareText, smsHref } from "@/lib/share/results";

/**
 * Save the results for later without an account: the phone's share sheet (or
 * copy to clipboard), a text message to yourself, or a printout. The text is
 * made on the device from what's on screen, so nothing reaches our servers.
 */
export function ShareBar({ listings, issueLabel, lang }: { listings: PublicListing[]; issueLabel: string; lang: Lang }) {
  const t = UI[lang];
  const [status, setStatus] = useState("");
  const [pageUrl, setPageUrl] = useState<string>();
  useEffect(() => setPageUrl(window.location.origin), []);
  const text = shareText(listings, issueLabel, lang, pageUrl);

  async function share() {
    setStatus("");
    if (navigator.share) {
      try {
        await navigator.share({ title: t.shareTitle(issueLabel), text });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // they closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus(t.copied);
    } catch {
      window.print();
    }
  }

  return (
    <div className="share-bar">
      <p className="share-note">{t.shareNote}</p>
      <div className="share-actions">
        <button type="button" className="btn soft" onClick={share}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12M7 8l5-5 5 5" />
            <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
          </svg>
          {t.shareBtn}
        </button>
        <a className="btn soft touch-only" href={smsHref(text)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
          </svg>
          {t.textMe}
        </a>
        <button type="button" className="btn soft" onClick={() => window.print()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 9V3h10v6" />
            <rect x="3" y="9" width="18" height="8" rx="2" />
            <path d="M7 14h10v7H7z" />
          </svg>
          {t.printBtn}
        </button>
      </div>
      <p className="share-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
