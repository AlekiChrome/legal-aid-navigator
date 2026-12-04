"use client";

import { useState } from "react";

type Field = "phone" | "hours" | "address" | "helpsWith" | "eligibility";
type Props = { listingId: string; token: string; current: Partial<Record<Field, string>> };

const LABELS: Record<Field, string> = {
  phone: "Phone number for new clients",
  hours: "Hours",
  address: "Address people can visit",
  helpsWith: "What you help with",
  eligibility: "Who can get help",
};

export function PartnerForm({ listingId, token, current }: Props) {
  const [mode, setMode] = useState<"correct" | "change">();
  const [changes, setChanges] = useState<Partial<Record<Field, string>>>({});
  const [accepting, setAccepting] = useState<"yes" | "no" | "waitlist" | "unknown">("unknown");
  const [contactRole, setContactRole] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ confirmed: boolean; changesSent: number } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const res = await fetch("/api/partner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, token, allCorrect: mode === "correct", changes: mode === "change" ? changes : {}, acceptingClients: accepting, contactRole }),
    }).catch(() => null);
    if (res?.ok) {
      setDone(await res.json());
      setStatus("idle");
    } else {
      const data = (await res?.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Couldn't send. Please try again.");
      setStatus("error");
    }
  }

  if (done) {
    return (
      <div className="form-card" role="status">
        {done.confirmed ? (
          <p className="result ok">Thank you! Residents now see your listing as &ldquo;Confirmed by the organization&rdquo; with today&apos;s date.</p>
        ) : (
          <p className="result warn">
            Thank you. We got {done.changesSent > 0 ? `${done.changesSent} change${done.changesSent > 1 ? "s" : ""}` : "your update"} and will update the listing within 2 business days.
            {done.changesSent > 0 && " If the phone number or address changed, the listing is hidden until we've updated it, so nobody is sent to the old one."}
          </p>
        )}
        <p className="small">You can use this same link any time something changes.</p>
      </div>
    );
  }

  return (
    <form className="form-card partner-form" onSubmit={submit}>
      <fieldset>
        <legend>Is everything on your listing correct?</legend>
        <div className="choice-grid">
          <label className={`choice${mode === "correct" ? " on" : ""}`}>
            <input type="radio" name="mode" checked={mode === "correct"} onChange={() => setMode("correct")} required />
            <span className="choice-label">Yes, everything is correct</span>
          </label>
          <label className={`choice${mode === "change" ? " on" : ""}`}>
            <input type="radio" name="mode" checked={mode === "change"} onChange={() => setMode("change")} />
            <span className="choice-label">Something needs to change</span>
          </label>
        </div>
      </fieldset>

      {mode === "change" && (
        <fieldset>
          <legend>Fill in only what&apos;s different</legend>
          {(Object.keys(LABELS) as Field[]).map((f) => (
            <div key={f} className="check-row">
              <label className="sub-label" htmlFor={`f-${f}`}>{LABELS[f]}</label>
              <p className="small">Now: {current[f] ?? "Not listed"}</p>
              <textarea
                id={`f-${f}`} rows={2} maxLength={500} value={changes[f] ?? ""}
                onChange={(e) => setChanges((c) => ({ ...c, [f]: e.target.value }))}
              />
            </div>
          ))}
        </fieldset>
      )}

      {mode && (
        <>
          <fieldset>
            <legend>Are you taking new clients right now?</legend>
            <div className="seg">
              {(["yes", "waitlist", "no", "unknown"] as const).map((v) => (
                <label key={v} className={accepting === v ? "on" : undefined}>
                  <input type="radio" name="accepting" checked={accepting === v} onChange={() => setAccepting(v)} />
                  {v === "yes" ? "Yes" : v === "waitlist" ? "Waitlist" : v === "no" ? "Not right now" : "Prefer not to say"}
                </label>
              ))}
            </div>
            <p className="small">If you say no, residents still see your listing, with a note, and it moves to the bottom of results.</p>
          </fieldset>
          <label className="sub-label" htmlFor="role">Your role (optional)</label>
          <input id="role" value={contactRole} onChange={(e) => setContactRole(e.target.value)} maxLength={80} placeholder="For example: intake coordinator" />
          {status === "error" && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn primary big" disabled={status === "saving"}>
            {status === "saving" ? "Sending…" : mode === "correct" ? "Confirm my listing" : "Send changes"}
          </button>
        </>
      )}
    </form>
  );
}
