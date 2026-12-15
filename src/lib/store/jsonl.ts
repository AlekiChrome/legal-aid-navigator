import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { readOnlyHost, redis, type Redis } from "./redis";

/** An append-only list of records: feedback, problem reports, partner updates. */
export interface Log<T> {
  add(row: T): Promise<void>;
  list(): Promise<T[]>;
}

/**
 * Append-only JSON-lines file under data/runtime/ for local development.
 * `JsonlFile.at` picks where records actually go: Redis when it's configured,
 * this file on your own computer, or memory on a host that can't write files
 * and has no Redis yet (so nothing crashes, but records don't last).
 */
export class JsonlFile<T> implements Log<T> {
  constructor(private file: string) {}

  static at<T>(name: string): Log<T> {
    const r = redis();
    if (r) return new RedisLog<T>(r, `log:${name.replace(/\.jsonl$/, "")}`);
    if (readOnlyHost()) return new MemoryLog<T>();
    return new JsonlFile<T>(path.join(process.cwd(), "data", "runtime", name));
  }

  async add(row: T) {
    await mkdir(path.dirname(this.file), { recursive: true });
    await appendFile(this.file, JSON.stringify(row) + "\n", "utf-8");
  }

  async list(): Promise<T[]> {
    try {
      const raw = await readFile(this.file, "utf-8");
      return raw.split("\n").filter(Boolean).map((line) => JSON.parse(line) as T);
    } catch {
      return [];
    }
  }
}

/** Records kept as a Redis list, one JSON string per record. */
export class RedisLog<T> implements Log<T> {
  constructor(private r: Redis, private key: string) {}

  async add(row: T) {
    await this.r.command(["RPUSH", this.key, JSON.stringify(row)]);
  }

  async list(): Promise<T[]> {
    const raw = (await this.r.command(["LRANGE", this.key, 0, -1])) as string[] | null;
    return (raw ?? []).map((line) => JSON.parse(line) as T);
  }
}

/** Last resort on read-only hosts without Redis: keeps records until the server restarts. */
export class MemoryLog<T> implements Log<T> {
  private rows: T[] = [];
  async add(row: T) {
    this.rows.push(row);
  }
  async list() {
    return [...this.rows];
  }
}

/** Today's date in New York, where the people using this live. */
export function nycDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}
