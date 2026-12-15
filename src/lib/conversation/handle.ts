import { createUnderstand, type Understanding, type UnderstandFn } from "../ai/understand";
import { showUnverified } from "../config";
import { liveListings } from "../directory/live";
import { hashIdentifier } from "../security/hash";
import { allowAiCall } from "../security/rateLimit";
import { sessions } from "../store/sessions";
import { INITIAL_STATE, respond, type State } from "./engine";

/**
 * Messages the rules already understand don't need the AI: menu numbers,
 * keywords like MENU or STOP, and a bare ZIP code. Skipping it there is
 * faster, cheaper and sends less text out.
 */
const SIMPLE = /^\s*(\d{1,5}|[a-záéíóúñ]+|[\u4e00-\u9fff]{1,4})\s*[.!?。！？]*\s*$/i;
const STOP_WORDS = /^\s*(stop|stopall|unsubscribe|cancel|end|quit|parar|baja|alto|停止|退订)\s*$/i;

export function needsUnderstanding(text: string): boolean {
  if (STOP_WORDS.test(text)) return false;
  return !SIMPLE.test(text);
}

let defaultUnderstand: UnderstandFn | undefined;

export type Handled = { replies: string[]; state: State; understanding: Understanding | null };

/**
 * One incoming message from any channel (SMS, WhatsApp, the dev simulator).
 * The message text is used for this turn only and never written anywhere.
 */
export async function handleMessage(
  from: string,
  body: string,
  understand: UnderstandFn = (defaultUnderstand ??= createUnderstand()),
): Promise<Handled> {
  const key = hashIdentifier(from);
  const state = (await sessions.get(key)) ?? INITIAL_STATE;
  const understanding = needsUnderstanding(body) && (await allowAiCall()) ? await understand(body) : null;

  const turn = respond(state, body, {
    showUnverified: showUnverified(),
    listings: await liveListings(),
    understanding,
  });

  if (turn.state.step === "stopped") await sessions.delete(key);
  else await sessions.set(key, turn.state);
  return { ...turn, understanding };
}
