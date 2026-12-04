import { NextResponse } from "next/server";
import { findListing } from "@/lib/directory/repository";
import { feedback, FeedbackInput, toFeedback } from "@/lib/store/feedback";

export const runtime = "nodejs";

/** Anonymous "Was this helpful?" answers. Nothing about the person is stored. */
export async function POST(request: Request) {
  const parsed = FeedbackInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !findListing(parsed.data.listingId)) {
    return NextResponse.json({ error: "Invalid feedback" }, { status: 400 });
  }
  await feedback.add(toFeedback(parsed.data));
  return new NextResponse(null, { status: 204 });
}
