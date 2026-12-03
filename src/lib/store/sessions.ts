import type { State } from "../conversation/engine";

/**
 * Conversation state keyed by a hashed identifier, kept for 24 hours at most.
 * We store only the step, language, issue category, ZIP and which listings
 * were sent. Never message text.
 *
 * The in-memory store is for local development and a single server. Swap in a
 * Redis or Postgres implementation (same interface, with a TTL) before running
 * on serverless or more than one instance.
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

const globalForStore = globalThis as unknown as { __sessions?: SessionStore };
export const sessions: SessionStore = (globalForStore.__sessions ??= new MemorySessionStore());
