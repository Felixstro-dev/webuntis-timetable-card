import { describe, expect, it } from "vitest";
import { buildAgendaEntries } from "../src/card/agenda";
import { normalizeConfig } from "../src/config/schema";
import {
  describeCurrentNext,
  sortAgendaEntries,
  summarizeDayViews,
} from "../src/data/day-status";
import type {
  ChildConfig,
  ChildDayView,
  IncomingMessage,
  Lesson,
} from "../src/data/types";

function lesson(id: string, start: string, end: string, overrides: Partial<Lesson> = {}): Lesson {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return {
    id,
    childId: "mia",
    date: "2026-12-21",
    start: `2026-12-21T${start}:00.000+01:00`,
    end: `2026-12-21T${end}:00.000+01:00`,
    startMinutes: sh * 60 + sm,
    endMinutes: eh * 60 + em,
    subject: id,
    status: "regular",
    changed: { subject: false, teacher: false, room: false, time: false, additional: false },
    kind: "lesson",
    notes: [],
    periodCount: 2,
    ...overrides,
  };
}

const child: ChildConfig = { id: "mia", name: "Mia", deviceId: "device" };

function view(overrides: Partial<ChildDayView> = {}): ChildDayView {
  return {
    child,
    date: "2026-12-21",
    lessons: [],
    notices: [],
    unassignedMessages: [],
    lessonCount: 0,
    periodCount: 0,
    changeCount: 0,
    loading: false,
    stale: false,
    dataVersion: 1,
    ...overrides,
  };
}

describe("describeCurrentNext", () => {
  const mathe = lesson("Mathe", "07:45", "09:15");
  const physik = lesson("Physik", "09:35", "11:05");
  const sport = lesson("Sport", "08:00", "08:45", { status: "cancelled" });
  const event = lesson("Klassenlehrerstunde", "08:00", "08:45", {
    kind: "event",
    periodCount: 0,
  });

  it("shows the next upcoming lesson before school starts", () => {
    const info = describeCurrentNext([mathe, physik], 7 * 60);
    expect(info).toBeDefined();
    expect(info?.current).toBeUndefined();
    expect(info?.next?.id).toBe("Mathe");
    expect(info?.text).toBe("Als Nächstes: Mathe 07:45");
    expect(info?.tooltip).toContain("Danach: Mathe");
  });

  it("shows the running lesson and what follows during class", () => {
    const info = describeCurrentNext([mathe, physik], 8 * 60);
    expect(info?.current?.id).toBe("Mathe");
    expect(info?.next?.id).toBe("Physik");
    expect(info?.text).toBe("Jetzt: Mathe bis 09:15 · danach Physik 09:35");
    expect(info?.tooltip).toContain("Jetzt: Mathe · 07:45–09:15");
    expect(info?.tooltip).toContain("Danach: Physik · 09:35–11:05");
  });

  it("prefers the lesson with the earliest start when several run at once", () => {
    const parallel = lesson("AG", "08:15", "09:00");
    const info = describeCurrentNext([mathe, physik, parallel], 8 * 60 + 30);
    expect(info?.current?.id).toBe("Mathe");
    expect(info?.next?.id).toBe("Physik");
  });

  it("shows only the running lesson during the last lesson of the day", () => {
    const info = describeCurrentNext([mathe, physik], 10 * 60);
    expect(info?.current?.id).toBe("Physik");
    expect(info?.next).toBeUndefined();
    expect(info?.text).toBe("Jetzt: Physik bis 11:05");
    expect(info?.tooltip).not.toContain("Danach");
  });

  it("ignores cancelled lessons and events and returns undefined after school", () => {
    expect(describeCurrentNext([sport, event], 8 * 60)).toBeUndefined();
    expect(describeCurrentNext([mathe, sport, event], 8 * 60)?.current?.id).toBe("Mathe");
    expect(describeCurrentNext([mathe, physik], 12 * 60)).toBeUndefined();
    expect(describeCurrentNext([], 8 * 60)).toBeUndefined();
  });

  it("shows the next lesson during a break", () => {
    const info = describeCurrentNext([mathe, physik], 9 * 60 + 25);
    expect(info?.current).toBeUndefined();
    expect(info?.next?.id).toBe("Physik");
    expect(info?.text).toBe("Als Nächstes: Physik 09:35");
  });

  it("treats the exact lesson end as no longer current", () => {
    const info = describeCurrentNext([mathe, physik], 9 * 60 + 15);
    expect(info?.current).toBeUndefined();
    expect(info?.next?.id).toBe("Physik");
  });
});

describe("summarizeDayViews", () => {
  it("aggregates exams, confirmed exams, changes, cancellations, errors and holidays", () => {
    const english = lesson("Englisch", "07:45", "09:15", {
      status: "substitution",
      exam: { source: "keyword", confidence: 0.8, confirmed: false, type: "Test", evidence: [] },
    });
    const deutsch = lesson("Deutsch", "09:35", "11:05", {
      status: "cancelled",
      exam: { source: "webuntis", confidence: 1, confirmed: true, type: "Klassenarbeit", evidence: [] },
    });
    const regular = lesson("Mathe", "11:25", "12:55");

    const summary = summarizeDayViews([
      view({ lessons: [english, deutsch], error: "offline" }),
      view({
        child: { ...child, id: "lea", name: "Lea" },
        lessons: [regular],
        error: "offline",
      }),
      view({
        child: { ...child, id: "jonas", name: "Jonas" },
        error: "offline",
        holiday: "Weihnachtsferien",
      }),
    ]);

    expect(summary).toEqual({
      exams: 2,
      confirmedExams: 1,
      changes: 2,
      cancelled: 1,
      errors: 1,
      hasEntries: true,
      holiday: "Weihnachtsferien",
    });
  });

  it("does not count data errors when a day still shows lessons", () => {
    const summary = summarizeDayViews([
      view({ lessons: [lesson("Mathe", "07:45", "09:15")], error: "offline" }),
      view({ child: { ...child, id: "lea" }, loading: true, error: "offline" }),
    ]);
    expect(summary.errors).toBe(0);
    expect(summary.hasEntries).toBe(true);
    expect(summary.changes).toBe(0);
    expect(summary.holiday).toBeUndefined();
  });

  it("keeps the first holiday label and reports an empty day", () => {
    const summary = summarizeDayViews([
      view({ child: { ...child, id: "a" }, holiday: "Ferien" }),
      view({ child: { ...child, id: "b" }, holiday: "Weihnachtsferien" }),
    ]);
    expect(summary.holiday).toBe("Ferien");
    expect(summary.hasEntries).toBe(false);
    expect(summary.errors).toBe(0);
    expect(summary.exams).toBe(0);
  });
});

describe("sortAgendaEntries", () => {
  it("sorts by start, end, subject and id without mutating the input", () => {
    const a = lesson("Mathe", "09:35", "11:05");
    const b = lesson("Physik", "07:45", "09:15");
    const c = lesson("Sport", "09:35", "10:20");
    const d = lesson("AG", "09:35", "11:05");
    const input = [a, b, c, d];
    const sorted = sortAgendaEntries(input);
    expect(sorted.map((entry) => entry.id)).toEqual(["Physik", "Sport", "AG", "Mathe"]);
    expect(input.map((entry) => entry.id)).toEqual(["Mathe", "Physik", "Sport", "AG"]);
  });
});

describe("buildAgendaEntries", () => {
  const config = normalizeConfig({
    display: { show_lesson_number: true },
    children: [{ name: "Mia", device_id: "device" }],
  });

  const mathe = lesson("Mathe", "07:45", "09:15");
  const sport = lesson("Sport", "08:00", "08:45", {
    status: "cancelled",
    id: "sport",
    subject: "Sport",
  });
  const physik = lesson("Physik", "09:35", "11:05", {
    id: "physik",
    subject: "Physik",
    teacher: "Krüger",
    room: "PH1",
  });
  const event = lesson("Klassenlehrerstunde", "11:05", "11:45", {
    id: "event",
    kind: "event",
    periodCount: 0,
  });
  const message: IncomingMessage = {
    id: "msg-1",
    childId: "mia",
    date: "2026-12-21",
    startMinutes: 585,
    endMinutes: 675,
    summary: "Mathearbeit",
  };
  const day = view({
    lessons: [physik, sport, mathe],
    notices: [event],
    unassignedMessages: [message],
  });

  it("renders lessons and notices chronologically with block numbers, current and next markers", () => {
    const entries = buildAgendaEntries(day, config, 8 * 60, true);
    expect(entries.map((entry) => entry.lesson.id)).toEqual([
      "Mathe",
      "sport",
      "physik",
      "event",
    ]);
    expect(entries.map((entry) => entry.number)).toEqual([1, 2, 3, 4]);
    expect(entries[0]).toMatchObject({ current: true, next: false });
    expect(entries[1]).toMatchObject({ current: false, next: false });
    expect(entries[2]).toMatchObject({ current: false, next: true });
    expect(entries[3]).toMatchObject({ current: false, next: false });
  });

  it("marks only the next active lesson as next and never marks cancelled lessons current", () => {
    const entries = buildAgendaEntries(day, config, 7 * 60 + 50, true);
    expect(entries.find((entry) => entry.lesson.id === "Mathe")).toMatchObject({
      current: true,
      next: false,
    });
    expect(entries.find((entry) => entry.lesson.id === "sport")).toMatchObject({
      current: false,
      next: false,
    });
    expect(entries.find((entry) => entry.lesson.id === "physik")).toMatchObject({
      current: false,
      next: true,
    });
  });

  it("does not mark anything current or next on other days", () => {
    const entries = buildAgendaEntries(day, config, 8 * 60, false);
    expect(entries.every((entry) => !entry.current && !entry.next)).toBe(true);
  });

  it("hides block numbers when disabled and keeps lesson presentation data", () => {
    const plain = normalizeConfig({ children: [{ name: "Mia", device_id: "device" }] });
    const entries = buildAgendaEntries(day, plain, 8 * 60, true);
    expect(entries.every((entry) => entry.number === undefined)).toBe(true);
    const physics = entries.find((entry) => entry.lesson.id === "physik");
    expect(physics?.presentation.meta).toEqual([
      { kind: "teacher", current: "Krüger" },
      { kind: "room", current: "PH1" },
    ]);
    const sportEntry = entries.find((entry) => entry.lesson.id === "sport");
    expect(sportEntry?.presentation.isCancelled).toBe(true);
    expect(sportEntry?.presentation.badges[0].label).toBe("Entfall");
  });

  it("returns no entries for a day without lessons or notices", () => {
    expect(buildAgendaEntries(view(), config, 8 * 60, true)).toEqual([]);
  });
});
