import { NextResponse } from "next/server";
import { z } from "zod";
import { showUnverified } from "@/lib/config";
import { liveListings } from "@/lib/directory/live";
import { toPublic } from "@/lib/directory/present";
import { search } from "@/lib/directory/repository";
import { ISSUE_AREAS } from "@/lib/directory/types";
import { LANGS } from "@/lib/i18n/messages";

export const runtime = "nodejs";

const Query = z.object({
  issue: z.enum(ISSUE_AREAS),
  zip: z.string().regex(/^\d{5}$/).optional(),
  lang: z.enum(LANGS).default("en"),
});

/** Listings for the website's results step. Nothing about the request is logged or stored. */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = Query.safeParse(params);
  if (!parsed.success) return NextResponse.json({ error: "Invalid search" }, { status: 400 });

  const now = new Date();
  const found = search(await liveListings(), { ...parsed.data, now, showUnverified: showUnverified() });
  return NextResponse.json(
    { listings: found.map((l) => toPublic(l, parsed.data.lang, now)) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
