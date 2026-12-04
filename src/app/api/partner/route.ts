import { NextResponse } from "next/server";
import { findListing } from "@/lib/directory/repository";
import { isValidPartnerToken } from "@/lib/security/partnerLinks";
import { corrections } from "@/lib/store/corrections";
import { PartnerUpdateInput, partnerUpdates, recordPartnerUpdate } from "@/lib/store/partnerUpdates";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = PartnerUpdateInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the form and try again." }, { status: 400 });
  }
  const { listingId, token } = parsed.data;
  if (!findListing(listingId) || !isValidPartnerToken(listingId, token)) {
    return NextResponse.json({ error: "This link isn't valid. Ask us for a new one." }, { status: 403 });
  }
  const { record, corrections: toReport } = recordPartnerUpdate(parsed.data);
  await partnerUpdates.add(record);
  for (const c of toReport) await corrections.add(c);
  return NextResponse.json({ confirmed: record.allCorrect, changesSent: toReport.length }, { status: 201 });
}
