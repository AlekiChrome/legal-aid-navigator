import { randomUUID } from "node:crypto";
import { handleMessage } from "@/lib/conversation/handle";
import { allowMessage } from "@/lib/security/rateLimit";

export const runtime = "nodejs";

const COOKIE = "nav_chat";
const MAX_LENGTH = 600;

/**
 * The website's chat button. It goes through the same handler as SMS and
 * WhatsApp, so replies are the same reviewed text and checked listings.
 * The browser gets a random id in a cookie (no name, no phone number), and
 * the message text is never stored.
 */
export async function POST(request: Request) {
  // Only accept messages sent from this site's own pages.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = ((await request.json()) as { body?: unknown }).body;
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  if (typeof body !== "string" || !body.trim()) return Response.json({ error: "empty" }, { status: 400 });

  const existing = request.headers.get("cookie")?.match(new RegExp(`(?:^|; )${COOKIE}=([\\w-]{36})`))?.[1];
  const id = existing ?? randomUUID();

  if (!(await allowMessage(id))) return Response.json({ error: "slow down" }, { status: 429 });

  const turn = await handleMessage(`web-${id}`, body.slice(0, MAX_LENGTH));
  const headers = new Headers();
  if (!existing) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    headers.set("set-cookie", `${COOKIE}=${id}; Path=/api/chat; Max-Age=86400; HttpOnly; SameSite=Strict${secure}`);
  }
  return Response.json({ replies: turn.replies, step: turn.state.step }, { headers });
}
