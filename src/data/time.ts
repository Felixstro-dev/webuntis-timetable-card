export type IsoDate = string;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const WALL_CLOCK_RE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function parseIsoDate(date: IsoDate): { year: number; month: number; day: number } {
  const match = ISO_DATE_RE.exec(date);
  if (!match) {
    throw new Error(`Ungültiges Datum: ${date}`);
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function isValidIsoDate(date: string): boolean {
  if (!ISO_DATE_RE.test(date)) {
    return false;
  }
  const { year, month, day } = parseIsoDate(date);
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

export function toUtcDate(date: IsoDate): Date {
  const { year, month, day } = parseIsoDate(date);
  return new Date(Date.UTC(year, month - 1, day));
}

export function fromUtcDate(date: Date): IsoDate {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate(),
  )}`;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const d = toUtcDate(date);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUtcDate(d);
}

/** 0 = Monday ... 6 = Sunday */
export function weekdayIndex(date: IsoDate): number {
  const day = toUtcDate(date).getUTCDay();
  return (day + 6) % 7;
}

export function startOfWeek(date: IsoDate): IsoDate {
  return addDays(date, -weekdayIndex(date));
}

export function getWeekDates(weekStart: IsoDate, count = 5): IsoDate[] {
  const dates: IsoDate[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = addDays(weekStart, i);
    if (weekdayIndex(date) < 5) {
      dates.push(date);
    }
  }
  return dates;
}

export interface IsoWeek {
  week: number;
  year: number;
}

export function isoWeekNumber(date: IsoDate): IsoWeek {
  const d = toUtcDate(date);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { week, year: d.getUTCFullYear() };
}

export function formatGermanDate(date: IsoDate): string {
  const { day, month, year } = parseIsoDate(date);
  return `${pad2(day)}.${pad2(month)}.${year}`;
}

export function formatGermanShortDate(date: IsoDate): string {
  const { day, month } = parseIsoDate(date);
  return `${pad2(day)}.${pad2(month)}.`;
}

export function formatDateRange(weekStart: IsoDate, days = 5): string {
  const end = addDays(weekStart, days - 1);
  const startParts = parseIsoDate(weekStart);
  const endParts = parseIsoDate(end);
  if (startParts.year === endParts.year) {
    return `${formatGermanShortDate(weekStart)}–${formatGermanDate(end)}`;
  }
  return `${formatGermanDate(weekStart)}–${formatGermanDate(end)}`;
}

export function weekdayLongName(index: number): string {
  return ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"][
    index
  ] ?? "";
}

export function weekdayShortName(index: number): string {
  return ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][index] ?? "";
}

export interface ZonedDateTimeParts {
  date: IsoDate;
  minutes: number;
  hour: number;
  minute: number;
}

export function dateTimePartsInZone(instant: Date, timeZone: string): ZonedDateTimeParts {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((item) => item.type === type);
    return part ? Number(part.value) : 0;
  };
  const hour = get("hour") % 24;
  const minute = get("minute");
  return {
    date: `${get("year")}-${pad2(get("month"))}-${pad2(get("day"))}`,
    hour,
    minute,
    minutes: hour * 60 + minute,
  };
}

export function todayInTimeZone(timeZone: string, now: Date = new Date()): IsoDate {
  return dateTimePartsInZone(now, timeZone).date;
}

export function nowMinutesInTimeZone(timeZone: string, now: Date = new Date()): number {
  return dateTimePartsInZone(now, timeZone).minutes;
}

export function parseWallClock(value: string | undefined | null): {
  date: IsoDate;
  minutes: number;
} | null {
  if (!value) {
    return null;
  }
  const match = WALL_CLOCK_RE.exec(value);
  if (!match) {
    return null;
  }
  const date = `${match[1]}-${match[2]}-${match[3]}`;
  if (!isValidIsoDate(date)) {
    return null;
  }
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (hour > 23 || minute > 59) {
    return null;
  }
  return { date, minutes: hour * 60 + minute };
}

export function zonedIsoToWallClock(
  value: string | undefined | null,
  timeZone: string,
): { date: IsoDate; minutes: number } | null {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const parts = dateTimePartsInZone(parsed, timeZone);
  return { date: parts.date, minutes: parts.minutes };
}

/** Parses an "HH:MM" wall-clock string into minutes since midnight. */
export function parseTimeString(value: string | undefined | null): number | undefined {
  if (!value) {
    return undefined;
  }
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) {
    return undefined;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) {
    return undefined;
  }
  return hour * 60 + minute;
}

export function minutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.round(minutes));
  const hour = Math.floor(clamped / 60);
  const minute = clamped % 60;
  return `${pad2(hour)}:${pad2(minute)}`;
}

export function formatMinutesDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (hours <= 0) {
    return `${rest} Min.`;
  }
  if (rest === 0) {
    return `${hours} Std.`;
  }
  return `${hours} Std. ${rest} Min.`;
}

export interface DefaultViewSelection {
  weekStart: IsoDate;
  selectedDate: IsoDate;
  todayInWeek: boolean;
}

/**
 * Picks the school week that should be shown by default.
 * On weekdays this is the current week with today selected. On weekends the
 * following Monday is selected so everyone immediately sees the next school day.
 */
export function getDefaultSelection(
  today: IsoDate,
  defaultView: "today" | "week" = "today",
): DefaultViewSelection {
  const weekday = weekdayIndex(today);
  if (weekday >= 5) {
    const weekStart = addDays(startOfWeek(today), 7);
    return { weekStart, selectedDate: weekStart, todayInWeek: false };
  }
  const weekStart = startOfWeek(today);
  if (defaultView === "week") {
    return { weekStart, selectedDate: weekStart, todayInWeek: today === weekStart };
  }
  return { weekStart, selectedDate: today, todayInWeek: true };
}

export function parseGermanWeekday(index: number): string {
  return weekdayLongName(index);
}
