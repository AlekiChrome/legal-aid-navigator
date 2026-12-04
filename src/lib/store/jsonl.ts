import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Append-only JSON-lines file under data/runtime/ for local development.
 * Every store here has the same small interface, so each can be swapped for a
 * database table before going to production.
 */
export class JsonlFile<T> {
  constructor(private file: string) {}

  static at<T>(name: string) {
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

/** Today's date in New York, where the people using this live. */
export function nycDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}
