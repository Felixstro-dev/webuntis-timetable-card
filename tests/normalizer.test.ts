import { describe, expect, it } from "vitest";
import {
  getAllLessons,
  getDayFromTimetable,
  normalizeCalendarMessages,
  normalizeRawTimetable,
} from "../src/data/event-normalizer";
import type { Lesson, RawGridEntry } from "../src/data/types";
import {
  MIA_RAW,
  JONAS_RAW,
  LEA_RAW,
  cloneRaw,
  entry,
  pos,
  resource,
} from "./fixtures";

function lessonsOf(date: string, raw = MIA_RAW, childId = "mia"): Lesson[] {
  return normalizeRawTimetable(raw, childId).days[date]?.lessons ?? [];
}

function bySubject(lessons: Lesson[], subject: string): Lesson {
  const found = lessons.find((lesson) => lesson.subject === subject);
  if (!found) {
    throw new Error(`Lesson ${subject} not found`);
  }
  return found;
}

describe("normalizeRawTimetable — lessons", () => {
  it("normalizes regular lessons with real times, teacher, room and status", () => {
    const lessons = lessonsOf("2026-12-21");
    const sachunterricht = bySubject(lessons, "Sachunterricht");
    expect(sachunterricht).toMatchObject({
      childId: "mia",
      date: "2026-12-21",
      startMinutes: 8 * 60 + 35,
      endMinutes: 9 * 60 + 20,
      status: "regular",
      kind: "lesson",
      teacher: "Brandt",
      room: "Klassenraum 3d",
      periodCount: 1,
    });
    expect(sachunterricht.changed).toEqual({
      subject: false,
      teacher: false,
      room: false,
      time: false,
      additional: false,
    });
    expect(sachunterricht.originalTeacher).toBeUndefined();
    expect(sachunterricht.originalRoom).toBeUndefined();
    expect(sachunterricht.originalSubject).toBeUndefined();
  });

  it("determines the resource type from the resource itself, not from the position", () => {
    const raw: RawGridEntry = {
      ids: [1],
      duration: { start: "2026-12-21T07:45:00.000+01:00", end: "2026-12-21T08:30:00.000+01:00" },
      type: "NORMAL_TEACHING_PERIOD",
      status: "CHANGED",
      // Deliberately unusual order: room first, teacher second, subject third.
      position1: [pos(resource("ROOM", "Raum 101"))],
      position2: [pos(resource("TEACHER", "Neue Lehrkraft", "ADDED"), resource("TEACHER", "Alte Lehrkraft", "REMOVED"))],
      position3: [pos(resource("SUBJECT", "Physik"))],
      position5: [pos(resource("CLASS", "10a"))],
    };
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson).toMatchObject({
      subject: "Physik",
      teacher: "Neue Lehrkraft",
      originalTeacher: "Alte Lehrkraft",
      room: "Raum 101",
      status: "substitution",
    });
    expect(lesson.changed.teacher).toBe(true);
    expect(lesson.changed.subject).toBe(false);
    expect(lesson.changed.room).toBe(false);
  });

  it("computes periods from the real duration, not from the ids array length", () => {
    const raw = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      subject: "Kurzfach",
      ids: [1, 2, 3, 4, 5],
    });
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson.periodCount).toBe(1);
    expect(bySubject(lessonsOf("2026-12-21", LEA_RAW, "lea"), "Alltagskultur, Ernährung, Soziales1")).toMatchObject({
      subjectShort: "AES",
      periodCount: 3,
    });
  });

  it("keeps WebUntis cancellation and substitution details", () => {
    const lessons = lessonsOf("2026-12-21", LEA_RAW, "lea");
    const physics = bySubject(lessons, "Physik");
    expect(physics).toMatchObject({
      status: "substitution",
      teacher: "Schulte",
      originalTeacher: "Krüger",
      room: "Physiksaal",
      rawType: "NORMAL_TEACHING_PERIOD",
      rawStatus: "CHANGED",
    });
    expect(physics.changed.teacher).toBe(true);

    const sport = bySubject(lessons, "Sport weiblich");
    expect(sport.status).toBe("cancelled");
    expect(sport.teacher).toBe("Fischer");
    expect(sport.room).toBe("Raum 101");
    expect(sport.originalTeacher).toBeUndefined();
  });

  it("treats a pure room change as modified, never as a substitution", () => {
    const raw = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      status: "CHANGED",
      subject: "Mathematik",
      teacher: "Weber",
      room: { value: "Raum 202", removed: "Raum 101", status: "ADDED" },
    });
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson.status).toBe("modified");
    expect(lesson.changed).toEqual({
      subject: false,
      teacher: false,
      room: true,
      time: false,
      additional: false,
    });
    expect(lesson.room).toBe("Raum 202");
    expect(lesson.originalRoom).toBe("Raum 101");
  });

  it("treats a subject change as a substitution and keeps the original subject", () => {
    const raw = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      status: "CHANGED",
      subject: { value: "Vertretungsstunde", removed: "Kunst", status: "ADDED" },
      teacher: "Weber",
    });
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson.status).toBe("substitution");
    expect(lesson.subject).toBe("Vertretungsstunde");
    expect(lesson.originalSubject).toBe("Kunst");
    expect(lesson.changed.subject).toBe(true);
    expect(lesson.changed.teacher).toBe(false);
  });

  it("keeps CHANGED entries without removed resources as modified and never invents originals", () => {
    const raw = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      status: "CHANGED",
      subject: "Deutsch",
      lessonInfo: "Raumänderung",
    });
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson.status).toBe("modified");
    expect(lesson.originalSubject).toBeUndefined();
    expect(lesson.originalTeacher).toBeUndefined();
    expect(lesson.originalRoom).toBeUndefined();
    expect(lesson.infoText).toBe("Raumänderung");
  });

  it("marks additional lessons as modified and time changes via moved", () => {
    const additional = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      status: "ADDITIONAL",
      subject: "Förderstunde",
    });
    const moved = entry({
      date: "2026-12-21",
      start: "09:00",
      end: "09:45",
      status: "REGULAR",
      subject: "Musik",
      moved: { from: "2026-12-21T08:00:00.000+01:00" },
    });
    const lessons = lessonsOf("2026-12-21", {
      format: 1,
      days: [{ date: "2026-12-21", gridEntries: [additional, moved] }],
    });
    expect(bySubject(lessons, "Förderstunde")).toMatchObject({
      status: "modified",
      changed: { subject: false, teacher: false, room: false, time: false, additional: true },
    });
    expect(bySubject(lessons, "Musik")).toMatchObject({
      status: "modified",
      changed: { subject: false, teacher: false, room: false, time: true, additional: false },
    });
  });

  it("collects multiple notes without duplicates and exposes lessonInfo", () => {
    const raw = entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      subject: "Englisch",
      lessonInfo: "Test Nr. 2",
      lessonText: "Test Nr. 2",
      notesAll: "Englisch Test Nr. 2 Thema: Unit 4",
      texts: ["Test Nr. 2", "Vokabeln"],
    });
    const [lesson] = lessonsOf("2026-12-21", { format: 1, days: [{ date: "2026-12-21", gridEntries: [raw] }] });
    expect(lesson.notes).toEqual(["Englisch Test Nr. 2 Thema: Unit 4", "Test Nr. 2", "Vokabeln"]);
    expect(lesson.infoText).toBe("Test Nr. 2");
  });

  it("normalizes subject colour and drops invalid colours", () => {
    const valid = entry({ date: "2026-12-21", start: "08:00", end: "08:45", subject: "A", color: "2FEECB" });
    const invalid = entry({ date: "2026-12-21", start: "09:00", end: "09:45", subject: "B", color: "red" });
    const lessons = lessonsOf("2026-12-21", {
      format: 1,
      days: [{ date: "2026-12-21", gridEntries: [valid, invalid] }],
    });
    expect(bySubject(lessons, "A").subjectColor).toBe("#2feecb");
    expect(bySubject(lessons, "B").subjectColor).toBeUndefined();
  });
});

describe("normalizeRawTimetable — events, long entries and holidays", () => {
  it("keeps WebUntis EVENT entries as notices instead of lessons", () => {
    const lessons = lessonsOf("2026-12-21", MIA_RAW, "mia");
    const event = lessons.find((item) => item.kind === "event");
    expect(event).toMatchObject({
      subject: "Weihnachtstheater",
      status: "regular",
      kind: "event",
      periodCount: 0,
      startMinutes: 9 * 60 + 35,
      endMinutes: 12 * 60 + 55,
      teacher: "Brandt",
      infoText: "Weihnachtstheater",
    });
  });

  it("uses the INFO resource or lessonInfo when an EVENT has no subject", () => {
    const raw = entry({
      date: "2026-12-22",
      start: "12:10",
      end: "12:55",
      type: "EVENT",
      status: "CHANGED",
      info: "Schulschluss",
    });
    const [event] = lessonsOf("2026-12-22", { format: 1, days: [{ date: "2026-12-22", gridEntries: [raw] }] });
    expect(event.kind).toBe("event");
    expect(event.subject).toBe("Schulschluss");
  });

  it("turns entries spanning 12 hours or more into a day notice without hiding other entries", () => {
    const longBroadcast = entry({
      date: "2026-12-22",
      start: "11:30",
      end: "23:59",
      type: "EVENT",
      status: "CHANGED",
      info: "Schöne Weihnachten und einen guten Rutsch!",
      classes: ["10a", "10b"],
    });
    const dayWithLessons = normalizeRawTimetable(
      { format: 1, days: [{ date: "2026-12-22", gridEntries: [longBroadcast, ...JONAS_RAW.days![1].gridEntries!] }] },
      "jonas",
    ).days["2026-12-22"];
    expect(dayWithLessons.lessons.some((lesson) => lesson.subject.includes("Weihnachten"))).toBe(false);
    expect(dayWithLessons.holiday).toBeUndefined();
    expect(dayWithLessons.lessons.length).toBeGreaterThan(0);

    const onlyBroadcast = normalizeRawTimetable(
      { format: 1, days: [{ date: "2026-12-27", gridEntries: [longBroadcast] }] },
      "jonas",
    ).days["2026-12-27"];
    expect(onlyBroadcast.lessons).toEqual([]);
    expect(onlyBroadcast.holiday).toBe("Schöne Weihnachten und einen guten Rutsch!");
  });

  it("uses raw backEntries holidays when no entries exist and prefers readable names", () => {
    const mia = normalizeRawTimetable(MIA_RAW, "mia");
    // "Ferien2" + date range label -> generic readable fallback.
    expect(mia.days["2026-12-23"]).toMatchObject({ lessons: [], holiday: "Ferien" });
    const lea = normalizeRawTimetable(LEA_RAW, "lea");
    expect(lea.days["2026-12-23"]).toMatchObject({ holiday: "Weihnachtsferien" });
    const jonas = normalizeRawTimetable(JONAS_RAW, "jonas");
    // Jonas has a broadcast grid entry AND a holiday back entry; holiday wins.
    expect(jonas.days["2026-12-23"]).toMatchObject({ lessons: [], holiday: "Ferien" });
  });

  it("does not overwrite lessons with a holiday label when both exist", () => {
    const day = entry({ date: "2026-12-23", start: "08:00", end: "08:45", subject: "Mathematik" });
    const normalized = normalizeRawTimetable(
      {
        format: 1,
        days: [
          {
            date: "2026-12-23",
            gridEntries: [day],
            backEntries: [{ type: "HOLIDAY", longName: "Weihnachtsferien", shortName: "Weihnachten" }],
          },
        ],
      },
      "child",
    );
    expect(normalized.days["2026-12-23"].lessons).toHaveLength(1);
  });

  it("skips malformed entries and unknown days instead of crashing", () => {
    const invalidTime = entry({ date: "2026-12-21", start: "25:00", end: "26:00", subject: "X" });
    const missingDuration = { ...entry({ date: "2026-12-21", start: "08:00", end: "08:45" }) };
    delete missingDuration.duration;
    const overnight = entry({ date: "2026-12-21", start: "23:30", end: "00:30", subject: "Nacht" });
    const valid = entry({ date: "2026-12-21", start: "08:00", end: "08:45", subject: "Gültig" });
    const normalized = normalizeRawTimetable(
      {
        format: 1,
        days: [
          { date: "2026-12-21", gridEntries: [invalidTime, missingDuration, overnight, valid, null as unknown as RawGridEntry] },
          { date: "", gridEntries: [valid] },
          {},
        ],
      },
      "child",
    );
    expect(Object.keys(normalized.days)).toEqual(["2026-12-21"]);
    expect(normalized.days["2026-12-21"].lessons.map((lesson) => lesson.subject)).toEqual(["Gültig"]);
  });

  it("handles empty and missing raw payloads gracefully", () => {
    expect(normalizeRawTimetable({ format: 1 }, "x")).toEqual({ childId: "x", days: {} });
    expect(normalizeRawTimetable({ format: 1, days: null }, "x").days).toEqual({});
    expect(getDayFromTimetable(undefined, "2026-12-21")).toBeUndefined();
    expect(getAllLessons(undefined)).toEqual([]);
  });

  it("sorts lessons by start time, longer entries first, then subject", () => {
    const late = entry({ date: "2026-12-21", start: "10:00", end: "10:45", subject: "B" });
    const short = entry({ date: "2026-12-21", start: "08:00", end: "08:45", subject: "A" });
    const long = entry({ date: "2026-12-21", start: "08:00", end: "09:30", subject: "Z" });
    const [first, second, third] = lessonsOf("2026-12-21", {
      format: 1,
      days: [{ date: "2026-12-21", gridEntries: [late, short, long] }],
    });
    expect([first.subject, second.subject, third.subject]).toEqual(["Z", "A", "B"]);
  });

  it("builds stable unique ids per child and date", () => {
    const raw = cloneRaw(MIA_RAW);
    const a = normalizeRawTimetable(raw, "mia");
    const b = normalizeRawTimetable(raw, "mia");
    const ids = a.days["2026-12-21"].lessons.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(b.days["2026-12-21"].lessons.map((lesson) => lesson.id));
    expect(ids.every((id) => id.startsWith("mia:2026-12-21:"))).toBe(true);
  });
});

describe("normalizeCalendarMessages", () => {
  const events = [
    {
      start: "2026-12-21T07:45:00+01:00",
      end: "2026-12-21T09:15:00+01:00",
      summary: "Mathematik",
      description: "KA Mathe KA 2",
      location: "Unterricht",
    },
    {
      start: "2026-12-21T23:30:00Z",
      end: "2026-12-22T00:15:00Z",
      summary: "  ",
    },
  ];

  it("converts calendar events to wall-clock times in the HA time zone", () => {
    const [math, late] = normalizeCalendarMessages(events, "lea", "Europe/Berlin");
    expect(math).toMatchObject({
      childId: "lea",
      summary: "Mathematik",
      description: "KA Mathe KA 2",
      location: "Unterricht",
      date: "2026-12-21",
      startMinutes: 7 * 60 + 45,
      endMinutes: 9 * 60 + 15,
      startIso: events[0].start,
    });
    // 23:30 UTC is 00:30 on the next day in Berlin (UTC+1).
    expect(late.date).toBe("2026-12-22");
    expect(late.startMinutes).toBe(30);
    expect(late.endMinutes).toBe(75);
    expect(late.summary).toBe("Mitteilung");
  });

  it("respects other time zones and tolerates invalid dates", () => {
    const [math] = normalizeCalendarMessages(events, "lea", "UTC");
    expect(math).toMatchObject({ date: "2026-12-21", startMinutes: 6 * 60 + 45 });
    const [invalid] = normalizeCalendarMessages(
      [{ start: "broken", end: "nope", summary: "Ohne Datum" }],
      "child",
      "Europe/Berlin",
    );
    expect(invalid.date).toBeUndefined();
    expect(invalid.startMinutes).toBeUndefined();
    expect(invalid.summary).toBe("Ohne Datum");
  });

  it("produces unique ids even for identical events", () => {
    const messages = normalizeCalendarMessages([events[0], events[0]], "lea", "Europe/Berlin");
    expect(messages[0].id).not.toBe(messages[1].id);
  });
});
