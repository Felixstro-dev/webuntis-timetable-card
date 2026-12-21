import { describe, expect, it } from "vitest";
import type { Lesson } from "../src/data/types";
import {
  blockGeometry,
  buildTimelineTicks,
  computeTimelineBounds,
  DEFAULT_TIMELINE_END,
  DEFAULT_TIMELINE_START,
  formatLessonTime,
  layoutOverlaps,
  nowLineTop,
} from "../src/data/timeline";

function lesson(
  id: string,
  start: string,
  end: string,
  overrides: Partial<Lesson> = {},
): Lesson {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  return {
    id,
    childId: "child",
    date: "2026-12-21",
    start: `2026-12-21T${start}`,
    end: `2026-12-21T${end}`,
    startMinutes: startHour * 60 + startMinute,
    endMinutes: endHour * 60 + endMinute,
    subject: id,
    status: "regular",
    changed: { subject: false, teacher: false, room: false, time: false, additional: false },
    kind: "lesson",
    notes: [],
    periodCount: 1,
    ...overrides,
  };
}

describe("computeTimelineBounds", () => {
  it("uses a compact default window when there are no entries", () => {
    expect(computeTimelineBounds([])).toEqual({
      startMinutes: DEFAULT_TIMELINE_START,
      endMinutes: DEFAULT_TIMELINE_END,
    });
    expect(DEFAULT_TIMELINE_START).toBe(7 * 60 + 30);
    expect(DEFAULT_TIMELINE_END).toBe(13 * 60 + 30);
  });

  it("derives the window from real lesson times with padding rounded outwards", () => {
    const bounds = computeTimelineBounds([
      lesson("a", "07:45", "08:30"),
      lesson("b", "09:35", "12:55"),
    ]);
    expect(bounds).toEqual({ startMinutes: 7 * 60 + 30, endMinutes: 13 * 60 + 15 });
  });

  it("keeps the window compact for a short day", () => {
    const bounds = computeTimelineBounds([lesson("a", "07:55", "08:40")]);
    expect(bounds).toEqual({ startMinutes: 7 * 60 + 45, endMinutes: 9 * 60 });
  });

  it("includes cancelled lessons and events so nothing is laid out off-screen", () => {
    const bounds = computeTimelineBounds([
      lesson("regular", "07:55", "09:25"),
      lesson("cancelled", "13:45", "15:15", { status: "cancelled" }),
      lesson("event", "16:00", "17:30", { kind: "event", periodCount: 0 }),
    ]);
    expect(bounds.startMinutes).toBe(7 * 60 + 45);
    expect(bounds.endMinutes).toBe(17 * 60 + 45);
  });

  it("supports custom padding and rounding options", () => {
    const bounds = computeTimelineBounds(
      [lesson("a", "08:03", "08:52")],
      { padMinutes: 0, roundMinutes: 5, defaultStartMinutes: 600, defaultEndMinutes: 900 },
    );
    expect(bounds).toEqual({ startMinutes: 8 * 60, endMinutes: 8 * 60 + 55 });
  });

  it("clamps to a valid day window and never returns an empty range", () => {
    const bounds = computeTimelineBounds(
      [lesson("early", "00:05", "00:05")],
      { padMinutes: 10, roundMinutes: 15 },
    );
    expect(bounds.startMinutes).toBe(0);
    expect(bounds.endMinutes).toBeGreaterThan(bounds.startMinutes);
    const late = computeTimelineBounds([lesson("late", "23:50", "23:59")]);
    expect(late.endMinutes).toBe(24 * 60);
  });
});

describe("buildTimelineTicks", () => {
  it("creates 15 minute minor ticks and hourly labels for long days", () => {
    const ticks = buildTimelineTicks({ startMinutes: 450, endMinutes: 795 }, 1);
    expect(ticks[0]).toEqual({ minute: 450, major: false, label: false, top: 0 });
    const labels = ticks.filter((tick) => tick.label).map((tick) => tick.minute);
    expect(labels).toEqual([480, 540, 600, 660, 720, 780]);
    expect(ticks.find((tick) => tick.minute === 540)).toMatchObject({ major: true, top: 90 });
    expect(ticks[ticks.length - 1].minute).toBe(795);
  });

  it("labels every 30 minutes for short days and uses the minute scale", () => {
    const ticks = buildTimelineTicks({ startMinutes: 450, endMinutes: 585 }, 0.8);
    const labels = ticks.filter((tick) => tick.label).map((tick) => tick.minute);
    expect(labels).toEqual([450, 480, 510, 540, 570]);
    expect(ticks.find((tick) => tick.minute === 480)?.top).toBe(24);
    expect(ticks.every((tick) => tick.top >= 0 && tick.top <= 108)).toBe(true);
  });
});

describe("layoutOverlaps", () => {
  it("keeps sequential lessons in a single full-width column", () => {
    const layout = layoutOverlaps([
      lesson("a", "07:45", "08:30"),
      lesson("b", "08:35", "09:20"),
      lesson("c", "09:35", "11:05"),
    ]);
    expect(layout.maxColumns).toBe(1);
    expect(layout.entries.map((item) => [item.lesson.id, item.column, item.columns])).toEqual([
      ["a", 0, 1],
      ["b", 0, 1],
      ["c", 0, 1],
    ]);
  });

  it("does not treat touching intervals as an overlap", () => {
    const layout = layoutOverlaps([
      lesson("a", "08:00", "08:45"),
      lesson("b", "08:45", "09:30"),
    ]);
    expect(layout.entries.map((item) => [item.lesson.id, item.column, item.columns])).toEqual([
      ["a", 0, 1],
      ["b", 0, 1],
    ]);
  });

  it("places overlapping entries side by side and reuses freed tracks", () => {
    const layout = layoutOverlaps([
      lesson("event", "09:35", "12:55", { kind: "event" }),
      lesson("cancelled-1", "09:35", "11:05", { status: "cancelled" }),
      lesson("cancelled-2", "11:20", "12:05", { status: "cancelled" }),
    ]);
    expect(layout.maxColumns).toBe(2);
    expect(layout.entries.map((item) => [item.lesson.id, item.column, item.columns])).toEqual([
      ["event", 0, 2],
      ["cancelled-1", 1, 2],
      ["cancelled-2", 1, 2],
    ]);
  });

  it("uses three columns for three simultaneous entries", () => {
    const layout = layoutOverlaps([
      lesson("a", "09:00", "11:00"),
      lesson("b", "09:30", "10:00"),
      lesson("c", "09:45", "10:30"),
    ]);
    expect(layout.maxColumns).toBe(3);
    expect(layout.entries.map((item) => [item.lesson.id, item.column, item.columns])).toEqual([
      ["a", 0, 3],
      ["b", 1, 3],
      ["c", 2, 3],
    ]);
  });

  it("lays out independent overlap clusters separately", () => {
    const layout = layoutOverlaps([
      lesson("a", "08:00", "09:00"),
      lesson("b", "08:30", "09:30"),
      lesson("c", "10:00", "11:00"),
      lesson("d", "10:30", "11:30"),
      lesson("e", "11:00", "12:00"),
    ]);
    expect(layout.maxColumns).toBe(2);
    const byId = Object.fromEntries(
      layout.entries.map((item) => [item.lesson.id, [item.column, item.columns]]),
    );
    expect(byId.a).toEqual([0, 2]);
    expect(byId.b).toEqual([1, 2]);
    expect(byId.c).toEqual([0, 2]);
    expect(byId.d).toEqual([1, 2]);
    // e starts when d (not c) is still running -> shares the second cluster.
    expect(byId.e).toEqual([0, 2]);
  });

  it("is deterministic regardless of input order and sorts by start time", () => {
    const entries = [
      lesson("late", "13:35", "15:50"),
      lesson("overlap-b", "09:35", "11:05"),
      lesson("early", "07:45", "09:15"),
      lesson("overlap-a", "09:30", "11:00"),
    ];
    const layout = layoutOverlaps(entries);
    expect(layout.entries.map((item) => item.lesson.id)).toEqual([
      "early",
      "overlap-a",
      "overlap-b",
      "late",
    ]);
  });

  it("returns an empty layout for no entries", () => {
    expect(layoutOverlaps([])).toEqual({ entries: [], maxColumns: 0 });
  });
});

describe("blockGeometry", () => {
  const bounds = { startMinutes: 450, endMinutes: 795 };

  it("maps a lesson onto the shared time axis", () => {
    const geometry = blockGeometry(lesson("a", "07:45", "08:30"), bounds, 1, 1, 0);
    expect(geometry).toEqual({ top: 15, height: 45, leftPercent: 0, widthPercent: 100 });
  });

  it("splits the column width for overlaps", () => {
    const geometry = blockGeometry(lesson("a", "09:35", "11:05"), bounds, 1, 2, 1);
    expect(geometry.top).toBe(125);
    expect(geometry.height).toBe(90);
    expect(geometry.leftPercent).toBe(50);
    expect(geometry.widthPercent).toBe(50);
  });

  it("scales with compact minute height", () => {
    const geometry = blockGeometry(lesson("a", "07:45", "08:30"), bounds, 0.8, 3, 2);
    expect(geometry.top).toBe(12);
    expect(geometry.height).toBe(36);
    expect(geometry.leftPercent).toBeCloseTo(66.67, 2);
    expect(geometry.widthPercent).toBeCloseTo(33.33, 2);
  });
});

describe("nowLineTop", () => {
  const bounds = { startMinutes: 450, endMinutes: 795 };

  it("returns the vertical position for today", () => {
    expect(nowLineTop("2026-12-21", "2026-12-21", 10 * 60 + 5, bounds, 1)).toBe(155);
    expect(nowLineTop("2026-12-21", "2026-12-21", 10 * 60 + 5, bounds, 0.8)).toBe(124);
  });

  it("returns undefined for other days or times outside the window", () => {
    expect(nowLineTop("2026-12-22", "2026-12-21", 600, bounds, 1)).toBeUndefined();
    expect(nowLineTop("2026-12-21", "2026-12-21", 449, bounds, 1)).toBeUndefined();
    expect(nowLineTop("2026-12-21", "2026-12-21", 796, bounds, 1)).toBeUndefined();
    expect(nowLineTop("2026-12-21", "2026-12-21", 450, bounds, 1)).toBe(0);
    expect(nowLineTop("2026-12-21", "2026-12-21", 795, bounds, 1)).toBe(345);
  });
});

describe("computeTimelineBounds — fixed time window", () => {
  it("expands the axis to a configured fixed window when lessons are inside", () => {
    const bounds = computeTimelineBounds([lesson("a", "08:00", "09:00")], {
      fixedStartMinutes: 7 * 60,
      fixedEndMinutes: 13 * 60 + 30,
    });
    expect(bounds).toEqual({ startMinutes: 7 * 60, endMinutes: 13 * 60 + 30 });
  });

  it("does not shrink the window when lessons lie outside the fixed range", () => {
    const bounds = computeTimelineBounds([lesson("a", "07:00", "14:00")], {
      fixedStartMinutes: 7 * 60 + 30,
      fixedEndMinutes: 13 * 60 + 30,
    });
    expect(bounds).toEqual({ startMinutes: 6 * 60 + 45, endMinutes: 14 * 60 + 15 });
  });

  it("supports one-sided fixed bounds and empty days", () => {
    expect(
      computeTimelineBounds([], { fixedStartMinutes: 8 * 60, fixedEndMinutes: 12 * 60 }),
    ).toEqual({ startMinutes: 8 * 60, endMinutes: 12 * 60 });
    expect(
      computeTimelineBounds([lesson("a", "08:00", "09:00")], { fixedStartMinutes: 7 * 60 }),
    ).toEqual({ startMinutes: 7 * 60, endMinutes: 9 * 60 + 15 });
    expect(
      computeTimelineBounds([lesson("a", "08:00", "09:00")], { fixedEndMinutes: 16 * 60 }),
    ).toEqual({ startMinutes: 7 * 60 + 45, endMinutes: 16 * 60 });
  });

  it("clamps fixed bounds to the day and keeps a valid range", () => {
    const bounds = computeTimelineBounds([], {
      fixedStartMinutes: -100,
      fixedEndMinutes: 24 * 60 + 500,
    });
    expect(bounds).toEqual({ startMinutes: 0, endMinutes: 24 * 60 });
    const inverted = computeTimelineBounds([], {
      fixedStartMinutes: 12 * 60,
      fixedEndMinutes: 8 * 60,
    });
    expect(inverted.endMinutes).toBeGreaterThan(inverted.startMinutes);
  });
});

describe("formatLessonTime", () => {
  it("shows real start and end times", () => {
    expect(formatLessonTime({ startMinutes: 7 * 60 + 45, endMinutes: 9 * 60 + 15 })).toBe(
      "07:45–09:15",
    );
  });
});
