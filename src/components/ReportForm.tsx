"use client";

import { useState } from "react";

export function ReportForm({ listingId }: { listingId: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    const res = await fetch("/api/corrections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId,
        reporterType: form.get("reporterType"),
        field: form.get("field"),
        note: form.get("note"),
        contact: form.get("contact"),
      }),
    }).catch(() => null);
    if (res?.ok) {
      setStatus("sent");
    } else {
      const data = (await res?.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Couldn't send. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="notice" role="status">
        Thank you. We&apos;ll check this within 2 business days.
      </p>
    );
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <label htmlFor="reporterType">Who are you?</label>
      <select id="reporterType" name="reporterType" defaultValue="resident">
        <option value="organization">Staff at this organization</option>
        <option value="partner">Staff at a partner organization</option>
        <option value="resident">A resident</option>
        <option value="other">Other</option>
      </select>

      <label htmlFor="field">What&apos;s wrong?</label>
      <select id="field" name="field" defaultValue="phone">
        <option value="phone">Phone number</option>
        <option value="address">Address</option>
        <option value="hours">Hours</option>
        <option value="eligibility">Who they help</option>
        <option value="languages">Languages</option>
        <option value="issue_areas">Kinds of problems they help with</option>
        <option value="closed">They&apos;ve closed or stopped this service</option>
        <option value="other">Something else</option>
      </select>

      <label htmlFor="note">What should it say?</label>
      <textarea id="note" name="note" rows={4} required minLength={3} maxLength={1000} />

      <label htmlFor="contact">How can we reach you? (optional)</label>
      <input id="contact" name="contact" maxLength={200} placeholder="Email or work phone, only if you want a reply" />
      <p className="small">Please don&apos;t include details about anyone&apos;s legal case.</p>

      {status === "error" && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn primary big" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
