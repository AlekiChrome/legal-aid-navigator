import { redis, type Redis } from "../store/redis";

/**
 * Limits that keep the public site from being flooded or running up AI costs.
 * In Redis when it's configured, so every server shares the same count; in
 * memory otherwise (local development, or a single server).
 */
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 40;
const hits = new Map<string, { count: number; resetAt: number }>();

/** Counts one use of `key` and says whether it's still under `limit` for this window. */
async function countUse(key: string, limit: number, windowMs: number, now: number, r: Redis | null): Promise<boolean> {
  if (r) {
    const [count] = (await r.pipeline([
      ["INCR", key],
      ["PEXPIRE", key, windowMs, "NX"],
    ])) as number[];
    return count <= limit;
  }
  const hit = hits.get(key);
  if (!hit || hit.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    return true;
  }
  hit.count++;
  return hit.count <= limit;
}

/** 40 messages per visitor per 10 minutes. */
export function allowMessage(visitor: string, now = Date.now(), limit = LIMIT, r: Redis | null = redis()): Promise<boolean> {
  const windowStart = Math.floor(now / WINDOW_MS);
  return countUse(r ? `rl:${visitor}:${windowStart}` : `rl:${visitor}`, limit, WINDOW_MS, now, r);
}

/**
 * A daily cap on AI calls for the whole site (AI_DAILY_LIMIT, 1,000 by
 * default). Once it's reached, messages are still answered, using the keyword
 * rules and menus instead.
 */
export function allowAiCall(now = Date.now(), r: Redis | null = redis(), limit = Number(process.env.AI_DAILY_LIMIT) || 1000): Promise<boolean> {
  const day = new Date(now).toISOString().slice(0, 10);
  return countUse(`ai:${day}`, limit, 2 * 86_400_000, now, r);
}
