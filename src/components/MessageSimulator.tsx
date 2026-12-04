"use client";

import { useEffect, useRef, useState } from "react";
import type { Understanding } from "@/lib/ai/understand";

type Bubble = { id: number; from: "you" | "app"; text: string };
type Labeled = { id: number; text: string; understanding: Understanding | null };

const SAMPLES = [
  "my landlord changed the locks and I'm in 11226",
  "no",
  "which ones are open right now?",
  "what should I bring?",
  "me quieren desalojar, vivo en 11212",
  "my boss hasn't paid me in 3 weeks",
];

function newNumber() {
  return `+1718555${String(Math.floor(1000 + Math.random() * 9000))}`;
}

/** A phone-style texting screen that talks to the real messenger, for local testing and demos. */
export function MessageSimulator({ aiOn }: { aiOn: boolean }) {
  const [from, setFrom] = useState(newNumber);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [labels, setLabels] = useState<Labeled[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const nextId = useRef(1);
  const threadRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    threadRef.current?.lastElementChild?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [bubbles]);

  async function send(text: string) {
    const body = text.trim();
    if (!body || sending) return;
    const id = nextId.current++;
    setBubbles((b) => [...b, { id, from: "you", text: body }]);
    setDraft("");
    setSending(true);
    try {
      const res = await fetch("/api/dev/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ from, body }),
      });
      const data = (await res.json()) as { replies: string[]; understanding: Understanding | null };
      setBubbles((b) => [...b, ...data.replies.map((r) => ({ id: nextId.current++, from: "app" as const, text: r }))]);
      setLabels((l) => [{ id, text: body, understanding: data.understanding }, ...l]);
    } catch {
      setBubbles((b) => [...b, { id: nextId.current++, from: "app", text: "(Couldn't reach the messenger. Is the dev server running?)" }]);
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setFrom(newNumber());
    setBubbles([]);
    setLabels([]);
  }

  return (
    <div className="sim">
      <div className="sim-intro">
        <h1 className="page-title">Message simulator</h1>
        <p className="lede">
          Text the messenger the way a resident would. Replies come from the same code as real SMS and WhatsApp. This page
          only exists on your computer.
        </p>
        <p className={`sim-ai ${aiOn ? "on" : "off"}`}>
          {aiOn
            ? "AI understanding is on. Write in your own words, in English or Spanish."
            : "AI understanding is off, so only the keyword rules are running. Add ANTHROPIC_API_KEY to .env.local and restart to turn it on."}
        </p>
      </div>

      <div className="sim-layout">
        <section className="sim-phone" aria-label="Text conversation">
          <header className="sim-top">
            <span className="logo" aria-hidden="true">BK</span>
            <span>
              <strong>Legal Aid Navigator</strong>
              <small>Texting from {from.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3")}</small>
            </span>
            <button type="button" className="sim-reset" onClick={reset}>
              New chat
            </button>
          </header>

          <ol className="sim-thread" ref={threadRef} aria-live="polite">
            {bubbles.length === 0 && <li className="sim-empty">Say hi, write HOLA, or describe a problem.</li>}
            {bubbles.map((b) => (
              <li key={b.id} className={`sim-bubble ${b.from}`}>
                <span className="sr-only">{b.from === "you" ? "You: " : "Navigator: "}</span>
                {b.text}
              </li>
            ))}
            {sending && (
              <li className="sim-bubble app typing" aria-label="Navigator is replying">
                <span />
                <span />
                <span />
              </li>
            )}
          </ol>

          <form
            className="sim-compose"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <label htmlFor="sim-input" className="sr-only">
              Your message
            </label>
            <input id="sim-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Text message" autoComplete="off" />
            <button type="submit" disabled={!draft.trim() || sending} aria-label="Send">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </form>
        </section>

        <aside className="sim-side">
          <h2>Try saying</h2>
          <div className="sim-samples">
            {SAMPLES.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} disabled={sending}>
                {s}
              </button>
            ))}
          </div>

          <h2>What the AI understood</h2>
          <p className="sim-note">
            The AI only fills in these labels. Every reply is prewritten text or a checked listing. Short replies like
            numbers, MENU or a ZIP code skip the AI.
          </p>
          {labels.length === 0 ? (
            <p className="sim-note">Nothing yet.</p>
          ) : (
            <ul className="sim-labels">
              {labels.map((l) => (
                <li key={l.id}>
                  <q>{l.text}</q>
                  {l.understanding ? (
                    <dl>
                      {(["language", "issue", "zip", "urgency", "intent"] as const).map((k) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{l.understanding![k] ?? "none"}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <span className="sim-rules">Handled by the rules</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
