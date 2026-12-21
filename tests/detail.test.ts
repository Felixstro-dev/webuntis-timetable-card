import { describe, expect, it } from "vitest";
import { buildLessonDetail } from "../src/card/detail";
import { buildLessonPresentation } from "../src/card/presentation";
import { normalizeConfig } from "../src/config/schema";
import type { Lesson, ResolvedCardConfig } from "../src/data/types";

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: "lesson-1",
    childId: "child_1",
    date: "2026-12-21",
    start: "07:45",
    end: "09:15",
    startMinutes: 7 * 60 + 45,
    endMinutes: 9 * 60 + 15,
    subject: "Mathematik",
    room: "Unterricht",
    teacher: "Weber",
    status: "regular",
    changed: { subject: false, teacher: false, room: false, time: false, additional: false },
    kind: "lesson",
    notes: [],
    periodCount: 2,
    ...overrides,
  };
}

function makeConfig(overrides: Record<string, unknown> = {}): ResolvedCardConfig {
  return normalizeConfig({
    children: [{ name: "Lea", device_id: "device-1" }],
    ...overrides,
  });
}

function detailFor(lesson: Lesson, config: ResolvedCardConfig = makeConfig()) {
  const presentation = buildLessonPresentation(lesson, config);
  return buildLessonDetail(lesson, presentation, config);
}

describe("buildLessonDetail — basics", () => {
  it("collects time, duration, period count, fields and raw codes", () => {
    const detail = detailFor(
      makeLesson({ rawType: "EXAM", rawStatus: "CHANGED", subjectShort: "MA" }),
    );
    expect(detail.timeRange).toBe("07:45 – 09:15");
    expect(detail.durationMinutes).toBe(90);
    expect(detail.periodCount).toBe(2);
    expect(detail.statusLabel).toBe("Regulär");
    expect(detail.subjectShort).toBe("MA");
    expect(detail.rawInfo).toBe("EXAM / CHANGED");
    expect(detail.fields).toEqual([
      { key: "teacher", label: "Lehrkraft", value: "Weber" },
      { key: "room", label: "Raum", value: "Unterricht" },
      { key: "status", label: "Status", value: "Regulär" },
    ]);
    expect(detail.badges).toEqual([]);
    expect(detail.changes).toEqual([]);
    expect(detail.notes).toEqual([]);
    expect(detail.exam).toBeUndefined();
  });

  it("omits raw info and short name when WebUntis did not supply them", () => {
    const detail = detailFor(makeLesson({ subjectShort: "Mathematik" }));
    expect(detail.rawInfo).toBeUndefined();
    expect(detail.subjectShort).toBeUndefined();
  });

  it("handles missing teacher and room without inventing data", () => {
    const detail = detailFor(makeLesson({ teacher: undefined, room: undefined }));
    expect(detail.fields.map((field) => field.key)).toEqual(["status"]);
    expect(detail.statusLabel).toBe("Regulär");
  });

  it("deduplicates notes, drops infoText repeats and ignores subject duplicates", () => {
    const detail = detailFor(
      makeLesson({
        infoText: "KA Mathe KA 2",
        notes: ["KA Mathe KA 2", "KA Mathe KA 2", "  Matheraum  "],
      }),
    );
    expect(detail.notes).toEqual(["KA Mathe KA 2", "Matheraum"]);
    // The presentation detail still exposes the plain infoText for the block.
    expect(detail.fields.find((field) => field.key === "status")?.value).toBe("Regulär");
  });

  it("hides fields for unknown statuses as 'Unbekannt'", () => {
    const detail = detailFor(makeLesson({ status: "unknown" }));
    expect(detail.statusLabel).toBe("Unbekannt");
  });
});

describe("buildLessonDetail — exams", () => {
  it("describes confirmed WebUntis exams with source and evidence", () => {
    const detail = detailFor(
      makeLesson({
        rawType: "EXAM",
        notes: ["KA Mathe KA 2"],
        infoText: "KA Mathe KA 2",
        exam: {
          confirmed: true,
          type: "Klassenarbeit",
          confidence: 1,
          source: "webuntis",
          evidence: ["KA"],
        },
      }),
    );
    expect(detail.exam).toEqual({
      confirmed: true,
      type: "Klassenarbeit",
      confidence: 100,
      sourceLabel: "WebUntis",
      evidence: ["KA"],
    });
    expect(detail.badges.map((badge) => badge.label)).toEqual(["Prüfung"]);
    expect(detail.notes).toEqual(["KA Mathe KA 2"]);
  });

  it("rounds suspicion confidence and labels keyword/calendar sources", () => {
    const keyword = detailFor(
      makeLesson({
        exam: {
          confirmed: false,
          type: "Test",
          confidence: 0.556,
          source: "keyword",
          evidence: ["Test"],
        },
      }),
    );
    expect(keyword.exam).toMatchObject({
      confirmed: false,
      confidence: 56,
      sourceLabel: "Stichwort-Erkennung",
    });
    expect(keyword.badges.map((badge) => badge.label)).toEqual(["Prüfung?"]);

    const calendar = detailFor(
      makeLesson({
        exam: {
          confirmed: false,
          type: "Klassenarbeit",
          confidence: 0.8,
          source: "calendar",
          evidence: ["Termin: KA Mathe"],
        },
      }),
    );
    expect(calendar.exam?.sourceLabel).toBe("Kalender");
    expect(calendar.exam?.evidence).toEqual(["Termin: KA Mathe"]);
  });

  it("omits exam details when exam indicators are disabled", () => {
    const detail = detailFor(
      makeLesson({
        exam: {
          confirmed: true,
          type: "Klassenarbeit",
          confidence: 1,
          source: "webuntis",
          evidence: [],
        },
      }),
      makeConfig({ display: { show_exam_indicators: false } }),
    );
    expect(detail.exam).toBeUndefined();
    expect(detail.badges.map((badge) => badge.label)).toEqual([]);
  });
});

describe("buildLessonDetail — changes", () => {
  it("lists a teacher substitution with original and new teacher", () => {
    const lesson = makeLesson({
      status: "substitution",
      teacher: "Schulte",
      originalTeacher: "Krüger",
      changed: { subject: false, teacher: true, room: false, time: false, additional: false },
    });
    const detail = detailFor(lesson);
    expect(detail.statusLabel).toBe("Vertretung");
    expect(detail.badges.map((badge) => badge.label)).toEqual(["Vertretung"]);
    expect(detail.changes).toEqual(["Lehrkraft geändert: Schulte statt Krüger"]);
    expect(detail.fields.find((field) => field.key === "teacher")).toEqual({
      key: "teacher",
      label: "Lehrkraft",
      value: "Schulte",
      original: "Krüger",
    });
  });

  it("keeps change types but hides teacher/room names when those displays are off", () => {
    const config = makeConfig({ display: { show_teacher: false, show_room: false } });
    const lesson = makeLesson({
      status: "substitution",
      teacher: "Schulte",
      originalTeacher: "Krüger",
      room: "Physiksaal",
      originalRoom: "Raum 4",
      changed: { subject: false, teacher: true, room: true, time: false, additional: false },
    });
    const detail = detailFor(lesson, config);
    expect(detail.fields.map((field) => field.key)).toEqual(["status"]);
    expect(detail.changes).toEqual(["Lehrkraft geändert", "Raum geändert"]);
  });

  it("labels pure room changes and subject/time/additional changes", () => {
    const roomOnly = detailFor(
      makeLesson({
        status: "modified",
        room: "Raum 2",
        originalRoom: "Raum 1",
        changed: { subject: false, teacher: false, room: true, time: false, additional: false },
      }),
    );
    expect(roomOnly.badges.map((badge) => badge.label)).toEqual(["Raumwechsel"]);
    expect(roomOnly.changes).toEqual(["Raum geändert: Raum 2 statt Raum 1"]);

    const combined = detailFor(
      makeLesson({
        status: "modified",
        subject: "Mathematik",
        originalSubject: "Deutsch",
        changed: { subject: true, teacher: false, room: false, time: true, additional: true },
      }),
    );
    expect(combined.originalSubject).toBe("Deutsch");
    expect(combined.changes).toEqual([
      "Fach geändert: Mathematik statt Deutsch",
      "Zeit geändert",
      "Zusatzstunde",
    ]);
  });

  it("explains cancelled lessons and generic WebUntis change markers", () => {
    const cancelled = detailFor(
      makeLesson({
        status: "cancelled",
        teacher: "Fischer",
        room: "Raum 101",
        changed: { subject: false, teacher: false, room: false, time: false, additional: false },
      }),
    );
    expect(cancelled.statusLabel).toBe("Entfall");
    expect(cancelled.changes).toEqual(["Stunde entfällt – kein Unterricht"]);
    expect(cancelled.badges.map((badge) => badge.label)).toEqual(["Entfall"]);

    const substitution = detailFor(makeLesson({ status: "substitution" }));
    expect(substitution.changes).toEqual(["Als Vertretung eingetragen"]);

    const modified = detailFor(makeLesson({ status: "modified", rawStatus: "CHANGED" }));
    expect(modified.changes).toEqual(["Von WebUntis als geändert markiert"]);

    const modifiedWithoutCode = detailFor(makeLesson({ status: "modified" }));
    expect(modifiedWithoutCode.changes).toEqual([]);
  });

  it("does not create a change list for event notices", () => {
    const detail = detailFor(
      makeLesson({
        kind: "event",
        status: "modified",
        subject: "Weihnachtstheater",
        notes: ["Weihnachtstheater", "Aula, 09:35–12:55"],
        infoText: "Weihnachtstheater",
        rawType: "EVENT",
        periodCount: 0,
      }),
    );
    expect(detail.statusLabel).toBe("Hinweis / Veranstaltung");
    expect(detail.changes).toEqual([]);
    expect(detail.notes).toEqual(["Aula, 09:35–12:55"]);
    expect(detail.rawInfo).toBe("EVENT");
    expect(detail.fields.map((field) => field.key)).toEqual(["status"]);
  });
});
