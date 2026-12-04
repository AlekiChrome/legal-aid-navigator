import { describe, expect, it } from "vitest";
import { describeOpenStatus, nycClock, openStatus } from "@/lib/directory/openNow";

const weekdays = [{ days: [1, 2, 3, 4, 5], open: "09:00", close: "17:00" }];
// Thursday Dec 3, 2026. Times given in UTC; New York is UTC-5 in December.
const at = (utcHour: number, utcMin = 0, day = 3) => new Date(Date.UTC(2026, 11, day, utcHour, utcMin));

describe("open now", () => {
  it("reads the clock in New York time", () => {
    expect(nycClock(at(14, 30))).toEqual({ day: 4, minutes: 9 * 60 + 30 });
  });

  it("is open during posted hours and says when it closes", () => {
    const s = openStatus(weekdays, at(15))!;
    expect(describeOpenStatus(s, "en")).toBe("Open now · closes 5pm");
    expect(describeOpenStatus(s, "es")).toBe("Abierto ahora · cierra a las 5pm");
  });

  it("says it opens later today before opening time", () => {
    expect(describeOpenStatus(openStatus(weekdays, at(12))!, "en")).toBe("Closed · opens today at 9am");
  });

  it("is closed at exactly closing time and points to the next day", () => {
    expect(describeOpenStatus(openStatus(weekdays, at(22))!, "en")).toBe("Closed · opens Friday at 9am");
  });

  it("skips the weekend", () => {
    expect(describeOpenStatus(openStatus(weekdays, at(16, 0, 5))!, "en")).toBe("Closed · opens Monday at 9am"); // Saturday
  });

  it("handles split schedules like Legal Hand's short Fridays", () => {
    const lh = [{ days: [2, 3, 4], open: "09:30", close: "15:30" }, { days: [5], open: "09:30", close: "12:30" }];
    expect(describeOpenStatus(openStatus(lh, at(18, 0, 4))!, "en")).toBe("Closed · opens Tuesday at 9:30am"); // Fri 1pm
  });

  it("shows nothing when hours aren't known", () => {
    expect(openStatus(undefined, at(15))).toBeUndefined();
  });
});

describe("read aloud", () => {
  it("reads phone numbers digit by digit", async () => {
    const { speakablePhone } = await import("@/lib/i18n/speech");
    expect(speakablePhone("(718) 487-2300")).toBe("7 1 8 4 8 7 2 3 0 0");
  });
});
