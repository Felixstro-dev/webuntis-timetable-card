import { describe, expect, it } from "vitest";
import type {
  ExamDetectionConfig,
  IncomingMessage,
  Lesson,
} from "../src/data/types";
import {
  applyExamEnrichment,
  DEFAULT_EXAM_KEYWORDS,
  detectExamText,
  detectLessonExam,
} from "../src/detection/exam-detector";
import { normalizeCalendarMessages, normalizeRawTimetable } from "../src/data/event-normalizer";
import { LEA_RAW, SAMPLE_CALENDAR_EVENTS } from "./fixtures";

const config: ExamDetectionConfig = {
  enabled: true,
  keywords: [...DEFAULT_EXAM_KEYWORDS],
  threshold: 0.55,
};

function lesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: "l1",
    childId: "child",
    date: "2026-12-21",
    start: "2026-12-21T07:45",
    end: "2026-12-21T09:15",
    startMinutes: 7 * 60 + 45,
    endMinutes: 9 * 60 + 15,
    subject: "Mathematik",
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

function message(overrides: Partial<IncomingMessage> = {}): IncomingMessage {
  return {
    id: "m1",
    childId: "child",
    summary: "Mathematik",
    description: "KA Mathe KA 2",
    date: "2026-12-21",
    startMinutes: 7 * 60 + 45,
    endMinutes: 9 * 60 + 15,
    ...overrides,
  };
}

describe("detectExamText — keywords", () => {
  it("recognizes German exam keywords case-insensitively", () => {
    for (const text of [
      "Klassenarbeit",
      "KLASSENARBEIT Mathe",
      "Schulaufgabe",
      "Klausur",
      "PRÜFUNG",
      "Pruefung",
      "Lernzielkontrolle",
      "Vokabeltest",
    ]) {
      const result = detectExamText(text);
      expect(result.matched, text).toBe(true);
      expect(result.confidence, text).toBeGreaterThanOrEqual(0.9);
    }
  });

  it("recognizes English exam keywords case-insensitively", () => {
    expect(detectExamText("Written Test Unit 3")).toMatchObject({
      matched: true,
      label: "Written test",
    });
    const oral = detectExamText("ORAL EXAM");
    expect(oral).toMatchObject({ matched: true, label: "Exam" });
    expect(oral.evidence).toEqual(expect.arrayContaining(["Exam", "Oral exam"]));
    expect(detectExamText("Final Exam")).toMatchObject({ matched: true, label: "Exam" });
    expect(detectExamText("Quiz").matched).toBe(true);
  });

  it("scores weak keywords lower than strong ones", () => {
    const test = detectExamText("Test");
    const quiz = detectExamText("Quiz");
    const klausur = detectExamText("Klausur");
    expect(test).toMatchObject({ matched: true, label: "Test", confidence: 0.65 });
    expect(quiz.confidence).toBe(0.6);
    expect(klausur.confidence).toBe(0.95);
    expect(quiz.confidence).toBeLessThan(klausur.confidence);
  });

  it("boosts confidence with context words and multiple keywords", () => {
    const plain = detectExamText("KA Mathe KA 2");
    const withContext = detectExamText("KA Mathe KA 2 Thema: Bruchrechnen");
    expect(plain.confidence).toBe(0.7);
    expect(withContext.confidence).toBe(0.78);
    const combined = detectExamText("Klausur Klausur Test");
    expect(combined.confidence).toBeGreaterThan(0.95);
    expect(combined.confidence).toBeLessThanOrEqual(0.98);
  });

  it("does not match ordinary words that merely contain a keyword", () => {
    for (const text of [
      "Hausaufgaben",
      "Gruppenarbeit",
      "Partnerarbeit",
      "Projektarbeit",
      "Zusammenarbeit",
      "Dokumentationsarbeit",
      "Testament",
      "Kantine",
      "Arbeitsblätter",
    ]) {
      expect(detectExamText(text).matched, text).toBe(false);
    }
  });

  it("returns no match for empty text and handles custom keywords", () => {
    expect(detectExamText("   ")).toEqual({ matched: false, label: "", confidence: 0, evidence: [] });
    expect(detectExamText(null)).toMatchObject({ matched: false });
    const custom = detectExamText("Große Projektpräsentation", { keywords: ["Projektpräsentation"] });
    expect(custom).toMatchObject({ matched: true, label: "Projektpräsentation", confidence: 0.75 });
    expect(detectExamText("Projektpräsentation", { keywords: ["Referat"] }).matched).toBe(false);
  });

  it("cools down confidence when context is absent and respects multiple keywords", () => {
    const result = detectExamText("Mathe Test Nr. 2");
    expect(result.evidence).toContain("Test");
    expect(result.confidence).toBe(0.73);
  });
});

describe("detectLessonExam", () => {
  it("treats WebUntis EXAM type as confirmed regardless of keywords", () => {
    const result = detectLessonExam(lesson({ rawType: "EXAM", notes: ["Abgabe tv"] }), config);
    expect(result).toEqual({
      confirmed: true,
      type: "Prüfung",
      confidence: 1,
      source: "webuntis",
      evidence: [],
    });
  });

  it("uses the keyword label for confirmed exams when a keyword is present", () => {
    const result = detectLessonExam(
      lesson({ rawType: "EXAM", notes: ["KA Mathe KA 2"] }),
      config,
    );
    expect(result).toMatchObject({ confirmed: true, type: "KA", source: "webuntis", confidence: 1 });
    expect(result?.evidence).toContain("KA");
  });

  it("marks keyword hits only as suspected, never confirmed", () => {
    const result = detectLessonExam(
      lesson({ notes: ["Englisch Test Nr. 2 Thema: Unit 4"] }),
      config,
    );
    expect(result).toMatchObject({
      confirmed: false,
      source: "keyword",
      type: "Test",
    });
    expect(result?.confidence).toBeCloseTo(0.73, 2);
  });

  it("respects the confidence threshold", () => {
    const notes = ["Kleine Quiz"];
    expect(detectLessonExam(lesson({ notes }), { ...config, threshold: 0.55 })?.confidence).toBe(0.6);
    expect(detectLessonExam(lesson({ notes }), { ...config, threshold: 0.7 })).toBeUndefined();
    const strong = ["Klassenarbeit Thema: Brüche"];
    expect(detectLessonExam(lesson({ notes: strong }), { ...config, threshold: 0.95 })).toBeDefined();
  });

  it("returns undefined when detection is disabled or the entry is a notice", () => {
    expect(
      detectLessonExam(lesson({ rawType: "EXAM", notes: ["Klassenarbeit"] }), {
        ...config,
        enabled: false,
      }),
    ).toBeUndefined();
    expect(
      detectLessonExam(lesson({ kind: "event", rawType: "EVENT", notes: ["Klassenarbeit"] }), config),
    ).toBeUndefined();
  });

  it("uses only configured keywords", () => {
    const restricted: ExamDetectionConfig = { ...config, keywords: ["Referat"] };
    expect(detectLessonExam(lesson({ notes: ["Klassenarbeit"] }), restricted)).toBeUndefined();
    expect(detectLessonExam(lesson({ notes: ["Referat Thema: Klima"] }), restricted)).toMatchObject({
      confirmed: false,
      type: "Referat",
    });
  });
});

describe("applyExamEnrichment — calendar messages", () => {
  it("attaches a calendar exam message to the single matching lesson", () => {
    const lessons = [lesson()];
    const result = applyExamEnrichment(lessons, [message()], config, "Europe/Berlin");
    expect(result.unassignedMessages).toEqual([]);
    expect(result.lessons[0].exam).toMatchObject({
      confirmed: false,
      source: "calendar",
      type: "KA",
    });
    expect(result.lessons[0].exam?.confidence).toBeCloseTo(0.7, 2);
    // Original input objects are not mutated.
    expect(lessons[0].exam).toBeUndefined();
  });

  it("keeps WebUntis-confirmed exams confirmed when a calendar message overlaps", () => {
    const confirmed = lesson({
      rawType: "EXAM",
      notes: ["KA Mathe KA 2"],
      exam: {
        confirmed: true,
        type: "KA",
        confidence: 1,
        source: "webuntis",
        evidence: ["KA"],
      },
    });
    const result = applyExamEnrichment([confirmed], [message()], config, "Europe/Berlin");
    expect(result.lessons[0].exam).toMatchObject({
      confirmed: true,
      source: "webuntis",
      confidence: 1,
      type: "KA",
    });
  });

  it("does not attach messages to lessons on another day or outside the overlap", () => {
    const otherDay = lesson({ id: "other-day", date: "2026-12-22" });
    const otherTime = lesson({
      id: "other-time",
      startMinutes: 10 * 60,
      endMinutes: 11 * 60,
    });
    const result = applyExamEnrichment(
      [otherDay, otherTime],
      [message()],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons.every((item) => item.exam === undefined)).toBe(true);
    expect(result.unassignedMessages).toHaveLength(1);
    expect(result.messageExams[0]?.exam.source).toBe("calendar");
  });

  it("keeps ambiguous messages unassigned when several lessons overlap and none matches the subject", () => {
    const math = lesson({ id: "math", subject: "Mathematik" });
    const physics = lesson({ id: "physics", subject: "Physik" });
    const result = applyExamEnrichment(
      [math, physics],
      [message({ summary: "Mitteilung", description: "Klassenarbeit" })],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons.every((item) => item.exam === undefined)).toBe(true);
    expect(result.unassignedMessages).toHaveLength(1);
  });

  it("uses a subject mention only to narrow multiple overlapping candidates", () => {
    const math = lesson({ id: "math", subject: "Mathematik" });
    const physics = lesson({ id: "physics", subject: "Physik" });
    const result = applyExamEnrichment(
      [math, physics],
      [message({ summary: "Mitteilung", description: "KA Mathe" })],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons.find((item) => item.id === "math")?.exam).toMatchObject({
      confirmed: false,
      source: "calendar",
    });
    expect(result.lessons.find((item) => item.id === "physics")?.exam).toBeUndefined();
    expect(result.unassignedMessages).toEqual([]);
  });

  it("matches abbreviated subjects against the full subject name", () => {
    const math = lesson({ id: "math", subject: "Mathematik", subjectShort: "Ma" });
    const physics = lesson({ id: "physics", subject: "Physik" });
    const result = applyExamEnrichment(
      [math, physics],
      [message({ summary: "Mitteilung", description: "Mathe KA" })],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons.find((item) => item.id === "math")?.exam).toBeDefined();
    expect(result.lessons.find((item) => item.id === "physics")?.exam).toBeUndefined();
  });

  it("ignores calendar messages without exam keywords or below the threshold", () => {
    const result = applyExamEnrichment(
      [lesson()],
      [
        message({ id: "a", summary: "Elternabend", description: "Bitte teilnehmen" }),
        message({ id: "b", summary: "Mathematik", description: "Quiz" }),
      ],
      { ...config, threshold: 0.7 },
      "Europe/Berlin",
    );
    expect(result.lessons[0].exam).toBeUndefined();
    expect(result.unassignedMessages).toEqual([]);
    expect(result.messageExams).toEqual([]);
  });

  it("never attaches calendar messages to event notices", () => {
    const event = lesson({ id: "event", kind: "event", subject: "Klassenlehrerstunde" });
    const result = applyExamEnrichment(
      [event],
      [message({ description: "KA Mathe" })],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons[0].exam).toBeUndefined();
    expect(result.unassignedMessages).toHaveLength(1);
  });

  it("falls back to the calendar ISO start/end when wall-clock fields are missing", () => {
    const [msg] = normalizeCalendarMessages(SAMPLE_CALENDAR_EVENTS, "lea", "Europe/Berlin");
    const timed = lesson({
      id: "math",
      subject: "Mathematik",
      date: "2026-12-21",
      startMinutes: 7 * 60 + 45,
      endMinutes: 9 * 60 + 15,
    });
    const result = applyExamEnrichment(
      [timed],
      [{ ...msg, date: undefined, startMinutes: undefined, endMinutes: undefined }],
      config,
      "Europe/Berlin",
    );
    expect(result.lessons[0].exam).toMatchObject({ source: "calendar" });
  });

  it("works end-to-end with real raw timetable fixtures and the exam calendar", () => {
    const lea = normalizeRawTimetable(LEA_RAW, "lea");
    const lessons = lea.days["2026-12-21"].lessons;
    const messages = normalizeCalendarMessages(SAMPLE_CALENDAR_EVENTS, "lea", "Europe/Berlin");
    const result = applyExamEnrichment(lessons, messages, config, "Europe/Berlin");
    const math = result.lessons.find((item) => item.subject === "Mathematik");
    const physics = result.lessons.find((item) => item.subject === "Physik");
    expect(math?.exam).toMatchObject({ confirmed: true, source: "webuntis" });
    expect(physics?.exam).toBeUndefined();
    // The second calendar event (2026-12-18) has no lesson in this day view.
    expect(result.unassignedMessages).toHaveLength(1);
  });

  it("returns nothing exam-related when detection is disabled", () => {
    const result = applyExamEnrichment(
      [lesson({ notes: ["Klassenarbeit"] })],
      [message()],
      { ...config, enabled: false },
      "Europe/Berlin",
    );
    expect(result.lessons[0].exam).toBeUndefined();
    expect(result.unassignedMessages).toEqual([]);
    expect(result.messageExams).toEqual([]);
  });
});
