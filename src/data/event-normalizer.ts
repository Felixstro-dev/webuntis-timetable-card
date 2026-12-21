import type {
  IncomingMessage,
  Lesson,
  NormalizedDay,
  NormalizedTimetable,
  RawCalendarEvent,
  RawDay,
  RawGridEntry,
  RawRestTimetable,
  RawText,
} from "./types";
import { parseWallClock, zonedIsoToWallClock } from "./time";
import {
  collectResources,
  currentValue,
  detectSubstitution,
  resourceInfoText,
} from "../detection/substitution-detector";
import { isCancelledEntry } from "../detection/cancellation-detector";

const PERIOD_MINUTES = 45;
const ALL_DAY_THRESHOLD_MINUTES = 12 * 60;

function nonEmpty(value: string | null | undefined): string | undefined {
  const trimmed = (value ?? "").trim();
  return trimmed.length ? trimmed : undefined;
}

function collectNotes(entry: RawGridEntry): string[] {
  const notes: string[] = [];
  const push = (value: string | null | undefined): void => {
    const text = nonEmpty(value);
    if (text) {
      notes.push(text);
    }
  };

  push(entry.notesAll);
  push(entry.lessonInfo);
  push(entry.lessonText);
  push(entry.substitutionText);
  push(entry.name);

  if (Array.isArray(entry.texts)) {
    for (const item of entry.texts as RawText[]) {
      push(item?.text);
    }
  }

  const unique: string[] = [];
  for (const note of notes) {
    if (!unique.includes(note)) {
      unique.push(note);
    }
  }
  return unique;
}

function normalizeSubjectColor(color: string | null | undefined): string | undefined {
  if (!color) {
    return undefined;
  }
  const cleaned = color.trim().replace(/^#/, "");
  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return undefined;
}

function wallClockTime(entry: RawGridEntry, date: string, fallback: string): string {
  const start = parseWallClock(entry.duration?.start);
  const minutes = start?.minutes;
  if (minutes === undefined) {
    return `${date}T${fallback}`;
  }
  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  const minute = String(minutes % 60).padStart(2, "0");
  return `${date}T${hour}:${minute}`;
}

function normalizeEventSubject(entry: RawGridEntry, notes: string[]): string {
  const infoResources = collectResources(entry, "INFO");
  const subjects = collectResources(entry, "SUBJECT");
  return (
    resourceInfoText(infoResources.current) ||
    currentValue(subjects.current) ||
    nonEmpty(entry.lessonInfo) ||
    nonEmpty(entry.notesAll) ||
    nonEmpty(entry.name) ||
    notes[0] ||
    "Hinweis"
  );
}

function isAllDayEntry(startMinutes: number, endMinutes: number): boolean {
  return endMinutes - startMinutes >= ALL_DAY_THRESHOLD_MINUTES;
}

function computePeriodCount(startMinutes: number, endMinutes: number): number {
  return Math.max(1, Math.round((endMinutes - startMinutes) / PERIOD_MINUTES));
}

function normalizeEntry(
  entry: RawGridEntry,
  childId: string,
  holidayEntries: string[],
): Lesson | undefined {
  const start = parseWallClock(entry.duration?.start);
  const end = parseWallClock(entry.duration?.end);
  if (!start || !end) {
    return undefined;
  }
  const date = start.date;
  if (end.minutes < start.minutes) {
    // Overnight entries are not part of a visible school day.
    return undefined;
  }

  const notes = collectNotes(entry);
  const rawType = (entry.type ?? "").toUpperCase();
  const subjects = collectResources(entry, "SUBJECT");
  const teachers = collectResources(entry, "TEACHER");
  const rooms = collectResources(entry, "ROOM");
  const infoResources = collectResources(entry, "INFO");

  const subject = currentValue(subjects.current);
  const teacher = currentValue(teachers.current);
  const room = currentValue(rooms.current);

  if (isAllDayEntry(start.minutes, end.minutes)) {
    const label = normalizeEventSubject(entry, notes);
    if (label && holidayEntries.length === 0) {
      holidayEntries.push(label);
    }
    return undefined;
  }

  const baseId = entry.ids?.length
    ? `${childId}:${date}:${entry.ids[0]}`
    : `${childId}:${date}:${entry.duration?.start ?? ""}:${subject ?? rawType}`;

  // WebUntis "EVENT" entries are announcements / class events. They are shown
  // as notices in the timeline but never counted as lessons.
  if (rawType === "EVENT") {
    const event: Lesson = {
      id: baseId,
      childId,
      date,
      start: wallClockTime(entry, date, "00:00"),
      end: wallClockTime(entry, date, "00:00"),
      startMinutes: start.minutes,
      endMinutes: end.minutes,
      subject: normalizeEventSubject(entry, notes),
      status: "regular",
      changed: { subject: false, teacher: false, room: false, time: false, additional: false },
      kind: "event",
      notes,
      periodCount: 0,
      rawType: entry.type,
      rawStatus: entry.status,
    };
    if (teacher) {
      event.teacher = teacher;
    }
    if (room) {
      event.room = room;
    }
    const infoText =
      nonEmpty(entry.lessonInfo) || nonEmpty(entry.notesAll) || nonEmpty(entry.lessonText);
    if (infoText) {
      event.infoText = infoText;
    }
    const color = normalizeSubjectColor(entry.color);
    if (color) {
      event.subjectColor = color;
    }
    return event;
  }

  const cancellation = isCancelledEntry(entry);
  const detection = detectSubstitution(entry);

  const lessonSubject =
    subject ||
    resourceInfoText(infoResources.current) ||
    nonEmpty(entry.lessonInfo) ||
    nonEmpty(entry.name) ||
    notes[0] ||
    "Unterricht";

  const lesson: Lesson = {
    id: baseId,
    childId,
    date,
    start: wallClockTime(entry, date, "00:00"),
    end: wallClockTime(entry, date, "00:00"),
    startMinutes: start.minutes,
    endMinutes: end.minutes,
    subject: lessonSubject,
    status: cancellation ? "cancelled" : detection.status,
    changed: detection.changed,
    kind: "lesson",
    notes,
    periodCount: computePeriodCount(start.minutes, end.minutes),
    rawType: entry.type,
    rawStatus: entry.status,
  };

  const subjectShort = subjects.current[0]?.shortName?.trim();
  if (subjectShort && subjectShort !== lessonSubject) {
    lesson.subjectShort = subjectShort;
  }
  if (teacher) {
    lesson.teacher = teacher;
  }
  if (room) {
    lesson.room = room;
  }
  if (detection.originalSubject) {
    lesson.originalSubject = detection.originalSubject;
  }
  if (detection.originalTeacher) {
    lesson.originalTeacher = detection.originalTeacher;
  }
  if (detection.originalRoom) {
    lesson.originalRoom = detection.originalRoom;
  }
  const infoText =
    nonEmpty(entry.lessonInfo) ||
    nonEmpty(entry.lessonText) ||
    nonEmpty(entry.substitutionText) ||
    nonEmpty(entry.notesAll);
  if (infoText) {
    lesson.infoText = infoText;
  }
  const color = normalizeSubjectColor(entry.color);
  if (color) {
    lesson.subjectColor = color;
  }

  return lesson;
}

function isDateRangeLabel(value: string): boolean {
  return /^\d{1,2}\.\d{1,2}\.\d{2,4}\s*[-–]\s*\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(value.trim());
}

function holidayLabel(day: RawDay): string | undefined {
  const backEntries = day.backEntries ?? [];
  const holiday = backEntries.find((item) => (item?.type ?? "").toUpperCase() === "HOLIDAY");
  if (!holiday) {
    return undefined;
  }
  const long = nonEmpty(holiday.longName);
  const short = nonEmpty(holiday.shortName);
  // WebUntis / the integration sometimes returns a date range or a generic
  // counter ("Ferien2") as the name. Prefer a readable holiday label then.
  if (long && !isDateRangeLabel(long)) {
    return long;
  }
  if (short && !/^ferien\s*\d+$/i.test(short)) {
    return short;
  }
  return "Ferien";
}

/**
 * Converts the raw `webuntis.get_rest_timetable` response into the normalized
 * card model. Nothing is invented: missing teachers, rooms or originals stay
 * undefined. Entries spanning 12 hours or more (WebUntis broadcasts them as
 * grid entries) become a day notice instead of a timeline block.
 */
export function normalizeRawTimetable(
  raw: RawRestTimetable,
  childId: string,
): NormalizedTimetable {
  const days: Record<string, NormalizedDay> = {};
  const rawDays = Array.isArray(raw.days) ? raw.days : [];

  for (const rawDay of rawDays) {
    const date = nonEmpty(rawDay.date);
    if (!date) {
      continue;
    }
    const day: NormalizedDay = { date, lessons: [] };
    const holiday = holidayLabel(rawDay);
    if (holiday) {
      day.holiday = holiday;
    }

    const longEntryLabels: string[] = [];
    for (const entry of rawDay.gridEntries ?? []) {
      if (!entry) {
        continue;
      }
      const lesson = normalizeEntry(entry, childId, longEntryLabels);
      if (lesson) {
        day.lessons.push(lesson);
      }
    }
    // A long broadcast entry (for example a holiday greeting shown for the
    // whole school) is only a day notice when no other entries exist.
    if (!day.holiday && longEntryLabels.length > 0 && day.lessons.length === 0) {
      day.holiday = longEntryLabels[0];
    }
    day.lessons.sort(
      (a, b) =>
        a.startMinutes - b.startMinutes ||
        b.endMinutes - a.endMinutes ||
        a.subject.localeCompare(b.subject, "de"),
    );
    days[date] = day;
  }

  return { childId, days };
}

export function normalizeCalendarMessages(
  events: RawCalendarEvent[],
  childId: string,
  timeZone: string,
): IncomingMessage[] {
  const messages: IncomingMessage[] = [];
  events.forEach((event, index) => {
    if (!event) {
      return;
    }
    const start = zonedIsoToWallClock(event.start, timeZone);
    const end = zonedIsoToWallClock(event.end, timeZone);
    const message: IncomingMessage = {
      id: `${childId}:msg:${start?.date ?? "unknown"}:${index}:${event.summary ?? ""}`,
      childId,
      summary: nonEmpty(event.summary) || "Mitteilung",
    };
    const description = nonEmpty(event.description);
    if (description) {
      message.description = description;
    }
    const location = nonEmpty(event.location);
    if (location) {
      message.location = location;
    }
    if (start) {
      message.date = start.date;
      message.startMinutes = start.minutes;
    }
    if (end) {
      message.endMinutes = end.minutes;
    }
    if (event.start) {
      message.startIso = event.start;
    }
    if (event.end) {
      message.endIso = event.end;
    }
    messages.push(message);
  });
  return messages;
}

export function getDayFromTimetable(
  timetable: NormalizedTimetable | undefined,
  date: string,
): NormalizedDay | undefined {
  return timetable?.days[date];
}

export function getAllLessons(day: NormalizedDay | undefined): Lesson[] {
  return day?.lessons ?? [];
}
