import type { Lang } from "../i18n/messages";

/** One block of regular hours. days: 0 = Sunday … 6 = Saturday. Times are 24-hour "HH:MM" in New York time. */
export type ScheduleBlock = { days: number[]; open: string; close: string };

export type OpenStatus =
  | { state: "open"; closesAt: string }
  | { state: "closed"; opensDay: number; opensAt: string; today: boolean };

const ZONE = "America/New_York";
const WEEKDAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Day of week and minutes since midnight in New York, wherever the server runs. */
export function nycClock(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { day: WEEKDAY[get("weekday")], minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/**
 * Whether a place is open right now by its regular hours, and if not, when it
 * next opens. Holidays aren't known, so the card says regular hours may differ.
 */
export function openStatus(schedule: ScheduleBlock[] | undefined, now: Date): OpenStatus | undefined {
  if (!schedule?.length) return undefined;
  const { day, minutes } = nycClock(now);

  for (const b of schedule) {
    if (b.days.includes(day) && minutes >= toMinutes(b.open) && minutes < toMinutes(b.close)) {
      return { state: "open", closesAt: b.close };
    }
  }
  // Look ahead up to a week for the next opening, starting later today.
  for (let offset = 0; offset < 8; offset++) {
    const d = (day + offset) % 7;
    const starts = schedule
      .filter((b) => b.days.includes(d))
      .map((b) => b.open)
      .filter((open) => offset > 0 || toMinutes(open) > minutes)
      .sort();
    if (starts.length) return { state: "closed", opensDay: d, opensAt: starts[0], today: offset === 0 };
  }
  return undefined;
}

const DAY_NAMES: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  zh: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
};

function clock(hhmm: string, lang: Lang): string {
  const h = Number(hhmm.slice(0, 2));
  const m = hhmm.slice(3, 5);
  const h12 = h % 12 || 12;
  if (lang === "zh") return `${h < 12 ? "上午" : "下午"}${h12}${m === "00" ? "点" : `:${m}`}`;
  const suffix = h < 12 ? "am" : "pm";
  return m === "00" ? `${h12}${suffix}` : `${h12}:${m}${suffix}`;
}

const STATUS: Record<Lang, { open: (t: string) => string; closed: (when: string, t: string) => string; today: string }> = {
  en: { open: (t) => `Open now · closes ${t}`, closed: (w, t) => `Closed · opens ${w} at ${t}`, today: "today" },
  es: { open: (t) => `Abierto ahora · cierra a las ${t}`, closed: (w, t) => `Cerrado · abre ${w} a las ${t}`, today: "hoy" },
  zh: { open: (t) => `营业中 · ${t}关门`, closed: (w, t) => `已关门 · ${w}${t}开门`, today: "今天" },
};

export function describeOpenStatus(s: OpenStatus, lang: Lang): string {
  const words = STATUS[lang];
  if (s.state === "open") return words.open(clock(s.closesAt, lang));
  const when = s.today ? words.today : DAY_NAMES[lang][s.opensDay];
  return words.closed(when, clock(s.opensAt, lang));
}
