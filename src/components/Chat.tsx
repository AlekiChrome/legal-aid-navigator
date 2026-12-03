"use client";

import { useEffect, useRef, useState } from "react";

type Line = { from: "bot" | "me"; text: string };

const QUICK_REPLIES = ["1", "2", "3", "4", "5", "MORE", "MENU"];

export function Chat() {
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const sessionId = useRef<string>("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A fresh id per tab; nothing about the visitor is stored in the browser.
    sessionId.current = crypto.randomUUID();
    void send("MENU", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  async function send(message: string, echo = true) {
    if (!message.trim() || busy) return;
    setBusy(true);
    if (echo) setLines((l) => [...l, { from: "me", text: message }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId.current, text: message }),
      });
      const data = (await res.json()) as { replies?: string[] };
      setLines((l) => [...l, ...(data.replies ?? []).map((t) => ({ from: "bot" as const, text: t }))]);
    } catch {
      setLines((l) => [...l, { from: "bot", text: "Something went wrong. Please try again, or call 311." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-label="Conversation">
      <div className="chat" ref={logRef} role="log" aria-live="polite">
        {lines.map((line, i) => (
          <div key={i} className={`bubble ${line.from}`}>
            <span className="sr-only">{line.from === "me" ? "You said: " : "Navigator: "}</span>
            {line.text}
          </div>
        ))}
      </div>
      <div className="quick" aria-label="Quick replies">
        {QUICK_REPLIES.map((q) => (
          <button key={q} type="button" className="ghost" onClick={() => send(q)} disabled={busy}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="send"
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
          setText("");
        }}
      >
        <label htmlFor="msg" className="sr-only">
          Your reply
        </label>
        <input id="msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a number or a few words" autoComplete="off" />
        <button type="submit" disabled={busy}>
          Send
        </button>
      </form>
    </section>
  );
}
