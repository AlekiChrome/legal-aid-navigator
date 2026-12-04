import { z } from "zod";
import { JsonlFile, nycDate } from "./jsonl";

export const FEEDBACK_REASONS = ["wrong_number", "no_answer", "couldnt_help", "other"] as const;

export const FeedbackInput = z.object({
  listingId: z.string().regex(/^[a-z0-9-]+$/),
  helpful: z.boolean(),
  reason: z.enum(FEEDBACK_REASONS).optional(),
});

export type FeedbackInput = z.infer<typeof FeedbackInput>;

/** Only the listing, the answer and the day. No session, device or address is kept. */
export type Feedback = FeedbackInput & { date: string };

export function toFeedback(input: FeedbackInput, now = new Date()): Feedback {
  return { listingId: input.listingId, helpful: input.helpful, reason: input.helpful ? undefined : input.reason, date: nycDate(now) };
}

export type FeedbackSummary = { helpful: number; notHelpful: number; reasons: Record<(typeof FEEDBACK_REASONS)[number], number> };

/** Counts for one listing over the last `days` days. A "no" never hides a listing by itself. */
export function summarizeFeedback(rows: Feedback[], listingId: string, now = new Date(), days = 90): FeedbackSummary {
  const since = nycDate(new Date(now.getTime() - days * 86_400_000));
  const mine = rows.filter((r) => r.listingId === listingId && r.date >= since);
  const reasons = { wrong_number: 0, no_answer: 0, couldnt_help: 0, other: 0 };
  for (const r of mine) if (!r.helpful && r.reason) reasons[r.reason] += 1;
  return { helpful: mine.filter((r) => r.helpful).length, notHelpful: mine.filter((r) => !r.helpful).length, reasons };
}

export const feedback = JsonlFile.at<Feedback>("feedback.jsonl");
