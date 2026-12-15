import { handleMessage } from "@/lib/conversation/handle";
import { isValidTwilioSignature, toTwiml } from "@/lib/security/twilio";

export const runtime = "nodejs";

/**
 * Twilio webhook for both SMS and WhatsApp (WhatsApp senders arrive as
 * "whatsapp:+1..."). Replies with TwiML. Message text is used for this turn
 * only and never written anywhere. If the AI is on, a redacted copy of the
 * text is sent to it for labels only (see src/lib/ai/understand.ts).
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
    return new Response("Text messaging isn't set up yet", { status: 503 });
  }

  const from = params.From;
  if (!from) return new Response("Missing sender", { status: 400 });

  const turn = await handleMessage(from, params.Body ?? "");
  return new Response(toTwiml(turn.replies), { headers: { "Content-Type": "text/xml; charset=utf-8" } });
}
