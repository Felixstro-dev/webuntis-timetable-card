import { describe, expect, it } from "vitest";
import {
  addDays,
  formatDateRange,
  formatGermanDate,
  getDefaultSelection,
  getWeekDates,
  isValidIsoDate,
  isoWeekNumber,
  minutesToTime,
  nowMinutesInTimeZone,
  parseTimeString,
  parseWallClock,
  startOfWeek,
  todayInTimeZone,
  weekdayIndex,
  zonedIsoToWallClock,
} from "../src/data/time";

describe("date helpers", () => {
  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addDays("2026-12-21", 7)).toBe("2026-12-28");
  });

  it("validates calendar dates strictly", () => {
    expect(isValidIsoDate("2026-12-21")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("21.12.2026")).toBe(false);
  });

  it("computes weekday indexes with Monday = 0", () => {
    expect(weekdayIndex("2026-12-21")).toBe(0);
    expect(weekdayIndex("2026-12-25")).toBe(4);
    expect(weekdayIndex("2026-12-26")).toBe(5);
    expect(weekdayIndex("2026-12-27")).toBe(6);
  });

  it("returns Monday to Friday for a school week", () => {
    const weekStart = startOfWeek("2026-12-23");
    expect(weekStart).toBe("2026-12-21");
    expect(getWeekDates(weekStart, 5)).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
    ]);
  });

  it("never includes Saturday or Sunday when counting school days", () => {
    const dates = getWeekDates("2026-12-26", 5);
    for (const date of dates) {
      expect(weekdayIndex(date)).toBeLessThan(5);
    }
  });

  it("calculates ISO calendar weeks around the year boundary", () => {
    expect(isoWeekNumber("2026-12-21")).toEqual({ week: 52, year: 2026 });
    expect(isoWeekNumber("2026-12-31")).toEqual({ week: 53, year: 2026 });
    expect(isoWeekNumber("2027-01-01")).toEqual({ week: 53, year: 2026 });
    expect(isoWeekNumber("2027-01-04")).toEqual({ week: 1, year: 2027 });
  });

  it("formats date ranges and single dates in German notation", () => {
    expect(formatGermanDate("2026-12-21")).toBe("21.12.2026");
    expect(formatDateRange("2026-12-21", 5)).toBe("21.12.–25.12.2026");
    expect(formatDateRange("2026-12-28", 5)).toBe("28.12.2026–01.01.2027");
  });

  it("formats minutes as HH:MM", () => {
    expect(minutesToTime(0)).toBe("00:00");
    expect(minutesToTime(465)).toBe("07:45");
    expect(minutesToTime(15 * 60 + 50)).toBe("15:50");
    expect(minutesToTime(23 * 60 + 59)).toBe("23:59");
  });
});

describe("time zones and DST", () => {
  it("uses the Europe/Berlin wall clock in winter (UTC+1)", () => {
    const instant = new Date("2026-12-21T23:30:00Z");
    expect(todayInTimeZone("Europe/Berlin", instant)).toBe("2026-12-22");
    expect(nowMinutesInTimeZone("Europe/Berlin", instant)).toBe(30);
  });

  it("rolls the date over at local midnight, not at UTC midnight", () => {
    const instant = new Date("2026-12-22T03:00:00Z");
    expect(todayInTimeZone("Europe/Berlin", instant)).toBe("2026-12-22");
    expect(todayInTimeZone("America/New_York", instant)).toBe("2026-12-21");
    expect(nowMinutesInTimeZone("America/New_York", instant)).toBe(22 * 60);
  });

  it("handles the start of daylight saving time in Europe/Berlin", () => {
    const before = new Date("2026-03-29T00:30:00Z"); // 01:30 CET
    const after = new Date("2026-03-29T01:30:00Z"); // 03:30 CEST
    expect(todayInTimeZone("Europe/Berlin", before)).toBe("2026-03-29");
    expect(nowMinutesInTimeZone("Europe/Berlin", before)).toBe(1 * 60 + 30);
    expect(nowMinutesInTimeZone("Europe/Berlin", after)).toBe(3 * 60 + 30);
  });

  it("handles the end of daylight saving time in Europe/Berlin", () => {
    const first = new Date("2026-10-25T00:30:00Z"); // 02:30 CEST
    const second = new Date("2026-10-25T01:30:00Z"); // 02:30 CET
    expect(nowMinutesInTimeZone("Europe/Berlin", first)).toBe(2 * 60 + 30);
    expect(nowMinutesInTimeZone("Europe/Berlin", second)).toBe(2 * 60 + 30);
    expect(nowMinutesInTimeZone("Europe/Berlin", new Date("2026-10-25T02:30:00Z"))).toBe(
      3 * 60 + 30,
    );
  });

  it("converts zoned ISO timestamps to wall-clock time in the configured zone", () => {
    const iso = "2026-12-21T07:45:00+01:00";
    expect(zonedIsoToWallClock(iso, "Europe/Berlin")).toEqual({
      date: "2026-12-21",
      minutes: 7 * 60 + 45,
    });
    expect(zonedIsoToWallClock(iso, "UTC")).toEqual({
      date: "2026-12-21",
      minutes: 6 * 60 + 45,
    });
    expect(zonedIsoToWallClock("not-a-date", "Europe/Berlin")).toBeNull();
    expect(zonedIsoToWallClock(undefined, "Europe/Berlin")).toBeNull();
  });

  it("keeps the wall-clock time embedded in WebUntis duration fields", () => {
    expect(parseWallClock("2026-12-21T07:45:00.000+01:00")).toEqual({
      date: "2026-12-21",
      minutes: 7 * 60 + 45,
    });
    expect(parseWallClock("2026-12-21T07:55")).toEqual({
      date: "2026-12-21",
      minutes: 7 * 60 + 55,
    });
    expect(parseWallClock("2026-02-30T08:00:00")).toBeNull();
    expect(parseWallClock("2026-12-21T24:00:00")).toBeNull();
    expect(parseWallClock(null)).toBeNull();
  });
});

describe("default selection", () => {
  it("shows today on a weekday", () => {
    expect(getDefaultSelection("2026-12-23", "today")).toEqual({
      weekStart: "2026-12-21",
      selectedDate: "2026-12-23",
      todayInWeek: true,
    });
  });

  it("selects Monday when the default view is the school week", () => {
    expect(getDefaultSelection("2026-12-23", "week")).toEqual({
      weekStart: "2026-12-21",
      selectedDate: "2026-12-21",
      todayInWeek: false,
    });
  });

  it("jumps to the next school week on Saturday and Sunday", () => {
    for (const today of ["2026-12-19", "2026-12-20"]) {
      expect(getDefaultSelection(today, "today")).toEqual({
        weekStart: "2026-12-21",
        selectedDate: "2026-12-21",
        todayInWeek: false,
      });
      expect(getDefaultSelection(today, "week").weekStart).toBe("2026-12-21");
    }
  });

  it("rolls over to the next week when a weekend lies between", () => {
    // Sunday 2027-01-03 -> Monday 2027-01-04
    expect(getDefaultSelection("2027-01-03", "today")).toEqual({
      weekStart: "2027-01-04",
      selectedDate: "2027-01-04",
      todayInWeek: false,
    });
  });
});

describe("parseTimeString", () => {
  it("parses valid wall-clock times into minutes since midnight", () => {
    expect(parseTimeString("00:00")).toBe(0);
    expect(parseTimeString("7:30")).toBe(450);
    expect(parseTimeString(" 07:45 ")).toBe(465);
    expect(parseTimeString("23:59")).toBe(23 * 60 + 59);
  });

  it("rejects empty, malformed and out-of-range values", () => {
    expect(parseTimeString(undefined)).toBeUndefined();
    expect(parseTimeString(null)).toBeUndefined();
    expect(parseTimeString("")).toBeUndefined();
    expect(parseTimeString("24:00")).toBeUndefined();
    expect(parseTimeString("12:60")).toBeUndefined();
    expect(parseTimeString("1230")).toBeUndefined();
    expect(parseTimeString("07:45:00")).toBeUndefined();
    expect(parseTimeString("ab:cd")).toBeUndefined();
  });
});
