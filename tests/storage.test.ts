import { describe, expect, it, vi } from "vitest";
import { RedisLog } from "@/lib/store/jsonl";
import { readOnlyHost, redisFromEnv, type Redis, type RedisValue } from "@/lib/store/redis";
import { RedisSessionStore } from "@/lib/store/sessions";
import { allowAiCall, allowMessage } from "@/lib/security/rateLimit";
import { INITIAL_STATE } from "@/lib/conversation/engine";

/** A stand-in for Upstash that understands the few commands the app uses. */
function fakeRedis(): Redis & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  const run = (args: (string | number)[]): RedisValue => {
    const [cmd, key, ...rest] = args.map(String);
    switch (cmd) {
      case "RPUSH":
        data.set(key, [...((data.get(key) as string[]) ?? []), ...rest]);
        return (data.get(key) as string[]).length;
      case "LRANGE":
        return (data.get(key) as string[]) ?? [];
      case "SET":
        data.set(key, rest[0]);
        return "OK";
      case "GET":
        return (data.get(key) as string) ?? null;
      case "DEL":
        return data.delete(key) ? 1 : 0;
      case "INCR": {
        const n = Number(data.get(key) ?? 0) + 1;
        data.set(key, n);
        return n;
      }
      case "PEXPIRE":
        return 1;
      default:
        throw new Error(`fake redis: ${cmd}`);
    }
  };
  return { data, command: async (a) => run(a), pipeline: async (cmds) => cmds.map(run) };
}

describe("hosted storage", () => {
  it("connects only when Upstash or Vercel's KV settings are present", () => {
    expect(redisFromEnv({})).toBeNull();
    expect(redisFromEnv({ UPSTASH_REDIS_REST_URL: "https://x.upstash.io", UPSTASH_REDIS_REST_TOKEN: "t" })).not.toBeNull();
    expect(redisFromEnv({ KV_REST_API_URL: "https://x.upstash.io", KV_REST_API_TOKEN: "t" })).not.toBeNull();
  });

  it("sends each command as one authorized request", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ result: "OK" }))) as unknown as typeof fetch;
    const r = redisFromEnv({ UPSTASH_REDIS_REST_URL: "https://x.upstash.io/", UPSTASH_REDIS_REST_TOKEN: "secret" }, fetchImpl)!;
    await r.command(["SET", "k", "v"]);
    const [url, init] = (fetchImpl as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0];
    expect(url).toBe("https://x.upstash.io");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer secret");
    expect(init.body).toBe('["SET","k","v"]');
  });

  it("keeps feedback and reports in a list", async () => {
    const log = new RedisLog<{ id: string }>(fakeRedis(), "log:feedback");
    await log.add({ id: "a" });
    await log.add({ id: "b" });
    expect(await log.list()).toEqual([{ id: "a" }, { id: "b" }]);
  });

  it("keeps conversations for 24 hours, shared by every server", async () => {
    const r = fakeRedis();
    const store = new RedisSessionStore(r);
    await store.set("abc", { ...INITIAL_STATE, lang: "zh" });
    expect((await store.get("abc"))?.lang).toBe("zh");
    await store.delete("abc");
    expect(await store.get("abc")).toBeUndefined();
  });

  it("knows when the host can't write files", () => {
    expect(readOnlyHost({ VERCEL: "1" })).toBe(true);
    expect(readOnlyHost({})).toBe(false);
  });
});

describe("shared limits", () => {
  it("counts messages per visitor across servers", async () => {
    const r = fakeRedis();
    for (let i = 0; i < 2; i++) expect(await allowMessage("v", 1_000, 2, r)).toBe(true);
    expect(await allowMessage("v", 1_000, 2, r)).toBe(false);
  });

  it("stops calling the AI after the daily cap, and starts again the next day", async () => {
    const r = fakeRedis();
    const day = Date.UTC(2026, 11, 15, 12);
    expect(await allowAiCall(day, r, 2)).toBe(true);
    expect(await allowAiCall(day, r, 2)).toBe(true);
    expect(await allowAiCall(day, r, 2)).toBe(false);
    expect(await allowAiCall(day + 86_400_000, r, 2)).toBe(true);
  });
});
