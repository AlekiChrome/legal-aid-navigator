import { handleMessage } from "@/lib/conversation/handle";

export const runtime = "nodejs";

/**
 * Local testing only: the message simulator sends texts here, and they go
 * through the same handler as real SMS. Turned off in production.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const { from, body } = (await request.json()) as { from?: string; body?: string };
  if (!from || typeof body !== "string") return Response.json({ error: "from and body are required" }, { status: 400 });
  const turn = await handleMessage(from, body);
  return Response.json({
    replies: turn.replies,
    step: turn.state.step,
    understanding: turn.understanding,
    aiOn: Boolean(process.env.ANTHROPIC_API_KEY),
  });
}
