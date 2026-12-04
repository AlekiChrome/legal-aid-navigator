/**
 * A simple per-visitor limit so one browser can't run up AI costs or flood
 * the service: 40 messages per 10 minutes. In memory, so it resets when the
 * server restarts; move it to Redis along with sessions before scaling out.
 */
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 40;
const hits = new Map<string, { count: number; resetAt: number }>();

export function allowMessage(key: string, now = Date.now(), limit = LIMIT): boolean {
  const hit = hits.get(key);
  if (!hit || hit.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    return true;
  }
  hit.count++;
  return hit.count <= limit;
}
