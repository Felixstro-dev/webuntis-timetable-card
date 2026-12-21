import { describe, expect, it } from "vitest";
import type { ExamInfo, Lesson } from "../src/data/types";
import { normalizeConfig } from "../src/config/schema";
import {
  buildLessonPresentation,
  formatSchoolEndTime,
  INFO_COLOR,
} from "../src/card/presentation";
import {
  accentContrastColor,
  formatClockTime,
  formatDateTimeTitle,
  formatLastUpdate,
  relativeLuminance,
  resolveAvatar,
} from "../src/card/helpers";

const config = normalizeConfig({});

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: "l1",
    childId: "child",
    date: "2026-12-21",
    start: "2026-12-21T07:45",
    end: "2026-12-21T09:15",
    startMinutes: 465,
    endMinutes: 555,
    subject: "Mathematik",
    teacher: "Weber",
    room: "R101",
    status: "regular",
    changed: { subject: false, teacher: false, room: false, time: false, additional: false },
    kind: "lesson",
    notes: [],
    periodCount: 2,
    rawType: "NORMAL_TEACHING_PERIOD",
    rawStatus: "REGULAR",
    ...overrides,
  };
}

const confirmedExam: ExamInfo = {
  confirmed: true,
  type: "KA",
  confidence: 1,
  source: "webuntis",
  evidence: ["KA"],
};

const suspectedExam: ExamInfo = {
  confirmed: false,
  type: "Test",
  confidence: 0.73,
  source: "keyword",
  evidence: ["Test"],
};

describe("buildLessonPresentation — colors and badges", () => {
  it("renders regular lessons with the regular colour, teacher and room", () => {
    const result = buildLessonPresentation(makeLesson(), config);
    expect(result.color).toBe(config.statusColors.regular);
    expect(result.badges).toEqual([]);
    expect(result.meta).toEqual([
      { kind: "teacher", current: "Weber" },
      { kind: "room", current: "R101" },
    ]);
    expect(result.originalSubject).toBeUndefined();
    expect(result.detail).toBeUndefined();
    expect(result.isEvent).toBe(false);
    expect(result.isCancelled).toBe(false);
    expect(result.isExam).toBe(false);
    expect(result.tooltip).toContain("Mathematik · 07:45–09:15 · 2 Std.");
    expect(result.tooltip).toContain("Weber · R101");
    expect(result.ariaLabel).toContain("Mathematik");
  });

  it("renders substitutions in the substitution colour with a badge", () => {
    const result = buildLessonPresentation(
      makeLesson({
        status: "substitution",
        teacher: "Schulte",
        originalTeacher: "Krüger",
        changed: { subject: false, teacher: true, room: false, time: false, additional: false },
      }),
      config,
    );
    expect(result.color).toBe(config.statusColors.substitution);
    expect(result.badges[0]).toMatchObject({ label: "Vertretung", color: config.statusColors.substitution });
    expect(result.badges[0].title).toBe("Lehrkraft geändert");
    expect(result.meta[0]).toEqual({ kind: "teacher", current: "Schulte", original: "Krüger" });
    expect(result.tooltip).toContain("Schulte statt Krüger");
  });

  it("renders a pure room change as Raumwechsel with modified colour", () => {
    const result = buildLessonPresentation(
      makeLesson({
        status: "modified",
        room: "Raum 202",
        originalRoom: "Raum 101",
        changed: { subject: false, teacher: false, room: true, time: false, additional: false },
      }),
      config,
    );
    expect(result.color).toBe(config.statusColors.modified);
    expect(result.badges).toEqual([
      { label: "Raumwechsel", color: config.statusColors.modified, title: "Raum geändert" },
    ]);
    expect(result.meta[1]).toEqual({ kind: "room", current: "Raum 202", original: "Raum 101" });
    expect(result.tooltip).toContain("Raum 202 statt Raum 101");
  });

  it("shows original subject with strikethrough data when the subject changed", () => {
    const result = buildLessonPresentation(
      makeLesson({
        status: "substitution",
        subject: "Vertretungsstunde",
        originalSubject: "Kunst",
        changed: { subject: true, teacher: false, room: false, time: false, additional: false },
      }),
      config,
    );
    expect(result.originalSubject).toBe("Kunst");
    expect(result.badges[0].title).toBe("Fach geändert");
    expect(result.tooltip).toContain("Fach: Vertretungsstunde statt Kunst");
  });

  it("does not show an original when WebUntis did not provide one", () => {
    const result = buildLessonPresentation(
      makeLesson({
        status: "modified",
        changed: { subject: false, teacher: false, room: false, time: true, additional: false },
      }),
      config,
    );
    expect(result.originalSubject).toBeUndefined();
    expect(result.badges).toEqual([
      { label: "Geändert", color: config.statusColors.modified, title: "Zeit geändert" },
    ]);
    expect(result.meta).toEqual([
      { kind: "teacher", current: "Weber" },
      { kind: "room", current: "R101" },
    ]);
  });

  it("uses the cancelled colour and Entfall badge for cancelled lessons", () => {
    const result = buildLessonPresentation(
      makeLesson({ status: "cancelled", rawStatus: "CANCELLED" }),
      config,
    );
    expect(result.color).toBe(config.statusColors.cancelled);
    expect(result.isCancelled).toBe(true);
    expect(result.badges).toEqual([{ label: "Entfall", color: config.statusColors.cancelled }]);
  });

  it("gives cancellation priority over exam colour but still shows both badges", () => {
    const result = buildLessonPresentation(
      makeLesson({ status: "cancelled", exam: confirmedExam }),
      config,
    );
    expect(result.color).toBe(config.statusColors.cancelled);
    expect(result.isExam).toBe(true);
    expect(result.badges.map((badge) => badge.label)).toEqual(["Prüfung", "Entfall"]);
  });

  it("renders confirmed exams in exam colour with Prüfung badge", () => {
    const result = buildLessonPresentation(makeLesson({ exam: confirmedExam }), config);
    expect(result.color).toBe(config.statusColors.exam);
    expect(result.isExam).toBe(true);
    expect(result.badges[0]).toMatchObject({ label: "Prüfung", color: config.statusColors.exam });
    expect(result.badges[0].title).toContain("Von WebUntis als Prüfung markiert");
  });

  it("marks suspected exams with Prüfung? and confidence in the tooltip", () => {
    const result = buildLessonPresentation(makeLesson({ exam: suspectedExam }), config);
    expect(result.color).toBe(config.statusColors.exam);
    expect(result.badges[0].label).toBe("Prüfung?");
    expect(result.badges[0].title).toContain("73 %");
    expect(result.badges[0].title).toContain("Test");
  });

  it("hides exam indicators when configured to", () => {
    const hidden = normalizeConfig({ display: { show_exam_indicators: false } });
    const result = buildLessonPresentation(
      makeLesson({ exam: confirmedExam, status: "substitution" }),
      hidden,
    );
    expect(result.isExam).toBe(false);
    expect(result.color).toBe(hidden.statusColors.substitution);
    expect(result.badges.map((badge) => badge.label)).toEqual(["Vertretung"]);
  });

  it("gives exam colour priority over substitution", () => {
    const result = buildLessonPresentation(
      makeLesson({ status: "substitution", exam: confirmedExam }),
      config,
    );
    expect(result.color).toBe(config.statusColors.exam);
    expect(result.badges.map((badge) => badge.label)).toEqual(["Prüfung", "Vertretung"]);
  });

  it("renders events as info notices without teacher/room or lesson badge", () => {
    const result = buildLessonPresentation(
      makeLesson({
        kind: "event",
        subject: "Klassenlehrerstunde",
        status: "regular",
        periodCount: 0,
        teacher: "Hartmann",
        room: "Aula",
        infoText: "Klassenlehrerstunde",
      }),
      config,
    );
    expect(result.color).toBe(INFO_COLOR);
    expect(result.isEvent).toBe(true);
    expect(result.badges).toEqual([{ label: "Info", color: INFO_COLOR }]);
    expect(result.meta).toEqual([]);
    expect(result.detail).toBeUndefined();
    expect(result.tooltip).toContain("Hinweis / Veranstaltung (kein Unterricht)");
  });
});

describe("buildLessonPresentation — display options and details", () => {
  it("hides teacher and room when disabled", () => {
    const hidden = normalizeConfig({ display: { show_teacher: false, show_room: false } });
    const result = buildLessonPresentation(makeLesson(), hidden);
    expect(result.meta).toEqual([]);
  });

  it("shows only room when teacher is hidden", () => {
    const hidden = normalizeConfig({ display: { show_teacher: false } });
    const result = buildLessonPresentation(makeLesson(), hidden);
    expect(result.meta).toEqual([{ kind: "room", current: "R101" }]);
  });

  it("exposes lesson info as detail unless it equals the subject", () => {
    expect(buildLessonPresentation(makeLesson({ infoText: "KA Mathe KA 2" }), config).detail).toBe(
      "KA Mathe KA 2",
    );
    expect(buildLessonPresentation(makeLesson({ infoText: "Mathematik" }), config).detail).toBeUndefined();
  });

  it("does not add an original when the field did not change", () => {
    const result = buildLessonPresentation(
      makeLesson({
        originalSubject: "Alt",
        originalTeacher: "Altlehrer",
        originalRoom: "AltRaum",
        status: "substitution",
        changed: { subject: false, teacher: false, room: false, time: false, additional: false },
      }),
      config,
    );
    expect(result.originalSubject).toBeUndefined();
    expect(result.meta[0]).toEqual({ kind: "teacher", current: "Weber" });
    expect(result.meta[1]).toEqual({ kind: "room", current: "R101" });
  });

  it("formats school end time and handles undefined", () => {
    expect(formatSchoolEndTime(15 * 60 + 50)).toBe("15:50");
    expect(formatSchoolEndTime(undefined)).toBeUndefined();
  });
});

describe("card helpers", () => {
  it("computes relative luminance and accessible contrast colours", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
    expect(relativeLuminance("not-a-color")).toBe(0);
    expect(relativeLuminance("#fff")).toBeCloseTo(1, 5);
    expect(accentContrastColor("#4a91c4")).toBe("#071018");
    expect(accentContrastColor("#ffb300")).toBe("#071018");
    expect(accentContrastColor("#123456")).toBe("#ffffff");
    expect(accentContrastColor("#000000")).toBe("#ffffff");
  });

  it("resolves avatar images from URLs and local paths, otherwise text", () => {
    expect(resolveAvatar("/local/mia.png", "Mia")).toEqual({ image: "/local/mia.png", text: "M" });
    expect(resolveAvatar("https://example.com/a.jpg", "Lea Muster")).toEqual({
      image: "https://example.com/a.jpg",
      text: "L",
    });
    expect(resolveAvatar("//cdn.example.com/a.png", "Jonas")).toMatchObject({
      image: "//cdn.example.com/a.png",
    });
    expect(resolveAvatar("data:image/png;base64,AAAA", "X")).toMatchObject({
      image: "data:image/png;base64,AAAA",
    });
    expect(resolveAvatar("/api/image/serve/abc", "X")).toMatchObject({
      image: "/api/image/serve/abc",
    });
    expect(resolveAvatar("🦊", "Mia")).toEqual({ text: "🦊" });
    expect(resolveAvatar(undefined, "Mia")).toEqual({ text: "M" });
    expect(resolveAvatar(undefined, "Lea Muster")).toEqual({ text: "LM" });
    expect(resolveAvatar(undefined, "  ")).toEqual({ text: "?" });
    expect(resolveAvatar("javascript:alert(1)", "Mia")).toEqual({ text: "javascript:alert(1)" });
  });

  it("formats timestamps in the configured time zone", () => {
    const ts = Date.parse("2026-12-21T13:02:00Z"); // 14:02 in Berlin
    expect(formatClockTime(ts, "Europe/Berlin")).toBe("14:02");
    expect(formatClockTime(ts, "UTC")).toBe("13:02");
    expect(formatLastUpdate(ts, "2026-12-21", "Europe/Berlin")).toBe("14:02");
    expect(formatLastUpdate(ts, "2026-12-22", "Europe/Berlin")).toBe("21.12. 14:02");
    expect(formatDateTimeTitle(ts, "Europe/Berlin")).toBe("21.12.2026 14:02");
    // Date rollover in another time zone.
    const late = Date.parse("2026-12-21T23:30:00Z");
    expect(formatDateTimeTitle(late, "Europe/Berlin")).toBe("22.12.2026 00:30");
    expect(formatLastUpdate(late, "2026-12-22", "Europe/Berlin")).toBe("00:30");
    expect(formatLastUpdate(late, "2026-12-21", "Europe/Berlin")).toBe("22.12. 00:30");
  });
});
