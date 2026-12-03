import { NextResponse } from "next/server";
import { findListing } from "@/lib/directory/repository";
import { CorrectionInput, corrections } from "@/lib/store/corrections";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = CorrectionInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid report" }, { status: 400 });
  }
  if (!findListing(parsed.data.listingId)) {
    return NextResponse.json({ error: "Unknown listing" }, { status: 404 });
  }
  const saved = await corrections.add(parsed.data);
  return NextResponse.json({ id: saved.id, pausesListing: saved.pausesListing }, { status: 201 });
}
