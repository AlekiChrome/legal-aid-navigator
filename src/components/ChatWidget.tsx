"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { linkPhones, quickReplies, splitReply, webText, type Option } from "@/lib/chat/parse";
import { Logo } from "./Logo";

type Bubble = { id: number; from: "you" | "app"; text: string; options: Option[] };

const GREETING: Bubble = {
  id: 0,
  from: "app",
  text: "Hi! Tell me what's going on, in your own words, and I'll find free legal help in Brooklyn.\n¡Hola! Cuénteme qué pasa, en sus propias palabras, y le busco ayuda legal gratis en Brooklyn.\n您好！用您自己的话告诉我发生了什么，我帮您在布鲁克林找免费法律帮助。",
  options: [
    { send: "1", label: "English" },
    { send: "2", label: "Español" },
    { send: "3", label: "中文" },
  ],
};

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="3" />
    </svg>
  );
}

/** The "Ask a question" button in the lower right, and the chat panel it opens. */
export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [quick, setQuick] = useState<Option[]>([]);
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const threadRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [bubbles, sending, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname?.startsWith("/dev/")) return null;

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  async function send(text: string, shown = text) {
    const body = text.trim();
    if (!body || sending) return;
    setBubbles((b) => [...b, { id: nextId.current++, from: "you", text: shown, options: [] }]);
    setDraft("");
    setQuick([]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await res.json()) as { replies?: string[] };
      const replies =
        res.status === 429
          ? ["You've sent a lot of messages. Please wait a few minutes, or call 311 and ask for free legal help."]
          : (data.replies ?? ["Something went wrong. Please try again, or call 311 and ask for free legal help."]);
      setBubbles((b) => [
        ...b,
        ...replies
          .map((r) => splitReply(webText(r)))
          .filter((r) => r.text || r.options.length)
          .map((r) => ({ id: nextId.current++, from: "app" as const, ...r })),
      ]);
      setQuick(quickReplies(replies.join("\n")));
    } catch {
      setBubbles((b) => [
        ...b,
        { id: nextId.current++, from: "app", text: "I couldn't connect. Check your internet, or call 311 and ask for free legal help.", options: [] },
      ]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  const lastAppId = [...bubbles].reverse().find((b) => b.from === "app")?.id;

  return (
    <>
      {open && (
        <section className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-head">
            <Logo inverse />
            <span className="chat-title">
              <strong id="chat-title">Ask the guide</strong>
              <small>Not a lawyer · Español · 中文</small>
            </span>
            <button type="button" className="chat-close" onClick={close} aria-label="Close chat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>
          <p className="chat-emergency">
            In danger? <a href="tel:911">Call 911</a> · ¿En peligro? <a href="tel:911">Llame al 911</a> · 有危险？<a href="tel:911">拨打 911</a>
          </p>

          <ol className="chat-thread" ref={threadRef} aria-live="polite" aria-busy={sending}>
            {bubbles.map((b) => (
              <li key={b.id} className={`chat-msg ${b.from}`}>
                <span className="sr-only">{b.from === "you" ? "You: " : "Guide: "}</span>
                {b.text && (
                  <div className="chat-bubble">
                    {linkPhones(b.text).map((p, i) => ("phone" in p ? <a key={i} href={p.tel}>{p.phone}</a> : <span key={i}>{p.text}</span>))}
                  </div>
                )}
                {b.options.length > 0 && (
                  <div className="chat-options">
                    {b.options.map((o) => (
                      <button key={o.send + o.label} type="button" onClick={() => send(o.send, o.label)} disabled={sending || b.id !== lastAppId}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
            {sending && (
              <li className="chat-msg app">
                <div className="chat-bubble typing" aria-label="The guide is replying">
                  <span />
                  <span />
                  <span />
                </div>
              </li>
            )}
          </ol>

          {quick.length > 0 && !sending && (
            <div className="chat-quick">
              {quick.map((q) => (
                <button key={q.send} type="button" onClick={() => send(q.send, q.label)}>
                  {q.label}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat-compose"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <label htmlFor="chat-input" className="sr-only">
              Your message
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type here · Escriba aquí · 在此输入"
              autoComplete="off"
              maxLength={600}
            />
            <button type="submit" disabled={!draft.trim() || sending} aria-label="Send">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </form>
          <p className="chat-privacy">Please don&apos;t include your name, address or case number. We don&apos;t save messages.</p>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        className={`chat-launcher${open ? " is-open" : ""}`}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Ask a question"}
      >
        {open ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <ChatIcon />
        )}
        <span className="chat-launcher-label" aria-hidden="true">
          {open ? "Close" : "Ask a question"}
        </span>
      </button>
    </>
  );
}
