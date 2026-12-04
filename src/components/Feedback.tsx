"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n/messages";
import { UI } from "@/lib/i18n/ui";

type Reason = "wrong_number" | "no_answer" | "couldnt_help" | "other";

/** "Was this helpful?" Sends only the listing, yes/no and a reason. */
export function Feedback({ listingId, lang }: { listingId: string; lang: Lang }) {
  const t = UI[lang];
  const [stage, setStage] = useState<"ask" | "why" | "done">("ask");

  async function send(helpful: boolean, reason?: Reason) {
    setStage("done");
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, helpful, reason }),
    }).catch(() => undefined); // feedback is best-effort; never block the resident
  }

  if (stage === "done") return <p className="feedback small" role="status">{t.feedbackThanks}</p>;

  if (stage === "why") {
    return (
      <div className="feedback" role="group" aria-label={t.feedbackWhy}>
        <span className="feedback-q">{t.feedbackWhy}</span>
        <div className="feedback-opts">
          {(Object.keys(t.reasons) as Reason[]).map((r) => (
            <button key={r} type="button" onClick={() => send(false, r)}>{t.reasons[r]}</button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="feedback" role="group" aria-label={t.feedbackQ}>
      <span className="feedback-q">{t.feedbackQ}</span>
      <div className="feedback-opts">
        <button type="button" onClick={() => send(true)}>{t.yes}</button>
        <button type="button" onClick={() => setStage("why")}>{t.no}</button>
      </div>
    </div>
  );
}
