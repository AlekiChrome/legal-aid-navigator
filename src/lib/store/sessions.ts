import type { State } from "../conversation/engine";
import { redis, type Redis } from "./redis";

/**
 * Conversation state keyed by a hashed identifier, kept for 24 hours at most.
 * We store only the step, language, issue category, ZIP and which listings
 * were sent. Never message text.
 *
 * In memory for local development; in Redis when it's configured, which
 * serverless hosts need because each request may run on a different server.
 */
export interface SessionStore {
  get(key: string): Promise<State | undefined>;
  set(key: string, state: State): Promise<void>;
  delete(key: string): Promise<void>;
}

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export class MemorySessionStore implements SessionStore {
  private data = new Map<string, { state: State; expires: number }>();

  constructor(private now: () => number = Date.now) {}

  async get(key: string) {
    const hit = this.data.get(key);
    if (!hit) return undefined;
    if (hit.expires <= this.now()) {
      this.data.delete(key);
      return undefined;
    }
    return hit.state;
  }

  async set(key: string, state: State) {
    this.data.set(key, { state, expires: this.now() + SESSION_TTL_MS });
  }

  async delete(key: string) {
    this.data.delete(key);
  }
}

/** Sessions shared by every server, expiring after 24 hours on their own. */
export class RedisSessionStore implements SessionStore {
  constructor(private r: Redis) {}

  async get(key: string) {
    const raw = (await this.r.command(["GET", `s:${key}`])) as string | null;
    return raw ? (JSON.parse(raw) as State) : undefined;
  }

  async set(key: string, state: State) {
    await this.r.command(["SET", `s:${key}`, JSON.stringify(state), "PX", SESSION_TTL_MS]);
  }

  async delete(key: string) {
    await this.r.command(["DEL", `s:${key}`]);
  }
}

const globalForStore = globalThis as unknown as { __sessions?: SessionStore };
const r = redis();
export const sessions: SessionStore = r ? new RedisSessionStore(r) : (globalForStore.__sessions ??= new MemorySessionStore());
