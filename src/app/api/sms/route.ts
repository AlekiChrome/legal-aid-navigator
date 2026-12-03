import { respond, INITIAL_STATE } from "@/lib/conversation/engine";
import { showUnverified } from "@/lib/config";
import { liveListings } from "@/lib/directory/live";
import { hashIdentifier } from "@/lib/security/hash";
import { isValidTwilioSignature, toTwiml } from "@/lib/security/twilio";
import { sessions } from "@/lib/store/sessions";

export const runtime = "nodejs";

/**
 * Twilio webhook for both SMS and WhatsApp (WhatsApp senders arrive as
 * "whatsapp:+1..."). Replies with TwiML. Message text is used for this turn
 * only and never written anywhere.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const params: Record<string, string> = {};
  form.forEach((value, key) => {
    if (typeof value === "string") params[key] = value;
  });

  const token = process.env.TWILIO_AUTH_TOKEN;
  if (token) {
    const url = process.env.PUBLIC_WEBHOOK_URL ?? request.url;
    if (!isValidTwilioSignature(token, request.headers.get("x-twilio-signature"), url, params)) {
      return new Response("Forbidden", { status: 403 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return new Response("Webhook not configured", { status: 500 });
  }

  const from = params.From;
  if (!from) return new Response("Missing sender", { status: 400 });

  const key = hashIdentifier(from);
  const state = (await sessions.get(key)) ?? INITIAL_STATE;
  const turn = respond(state, params.Body ?? "", { showUnverified: showUnverified(), listings: await liveListings() });

  if (turn.state.step === "stopped") await sessions.delete(key);
  else await sessions.set(key, turn.state);

  return new Response(toTwiml(turn.replies), { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
