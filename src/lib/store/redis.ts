/**
 * A tiny client for Upstash Redis over its REST API, so the app can run on
 * serverless hosts (like Vercel) where memory isn't shared between requests
 * and files can't be written. No extra package: each command is one fetch.
 *
 * Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN, or the KV_REST_API_URL
 * and KV_REST_API_TOKEN names that Vercel's Upstash integration adds for you.
 */
export type RedisValue = string | number | null | RedisValue[];

export interface Redis {
  command(args: (string | number)[]): Promise<RedisValue>;
  pipeline(commands: (string | number)[][]): Promise<RedisValue[]>;
}

export function redisFromEnv(env: Record<string, string | undefined> = process.env, fetchImpl: typeof fetch = fetch): Redis | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const base = url.replace(/\/$/, "");
  const call = async (path: string, body: unknown) => {
    const res = await fetchImpl(`${base}${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Redis request failed (${res.status})`);
    return res.json();
  };
  return {
    async command(args) {
      const data = (await call("", args)) as { result?: RedisValue; error?: string };
      if (data.error) throw new Error(data.error);
      return data.result ?? null;
    },
    async pipeline(commands) {
      const data = (await call("/pipeline", commands)) as { result?: RedisValue; error?: string }[];
      return data.map((d) => {
        if (d.error) throw new Error(d.error);
        return d.result ?? null;
      });
    },
  };
}

let shared: Redis | null | undefined;

/** The app's Redis connection, or null when none is configured (local development). */
export function redis(): Redis | null {
  if (shared === undefined) shared = redisFromEnv();
  return shared;
}

/** True on hosts where the app's folder is read-only, so files can't be written. */
export function readOnlyHost(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME || env.NETLIFY);
}
