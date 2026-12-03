import { NextResponse } from "next/server";
import { z } from "zod";
import { respond, INITIAL_STATE } from "@/lib/conversation/engine";
import { showUnverified } from "@/lib/config";
import { liveListings } from "@/lib/directory/live";
import { hashIdentifier } from "@/lib/security/hash";
import { sessions } from "@/lib/store/sessions";

export const runtime = "nodejs";

const Body = z.object({
  sessionId: z.string().uuid(),
  text: z.string().max(500),
});

/** Web chat uses the same engine and the same 24-hour session rules as SMS. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const key = hashIdentifier(`web:${parsed.data.sessionId}`);
  const state = (await sessions.get(key)) ?? INITIAL_STATE;
  const turn = respond(state, parsed.data.text, { showUnverified: showUnverified(), listings: await liveListings() });

  if (turn.state.step === "stopped") await sessions.delete(key);
  else await sessions.set(key, turn.state);

  return NextResponse.json({ replies: turn.replies });
}
