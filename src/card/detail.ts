import type { Lesson, ResolvedCardConfig } from "../data/types";
import { minutesToTime } from "../data/time";
import type { BlockBadge, LessonPresentation } from "./presentation";

export interface DetailField {
  key: "teacher" | "room" | "status";
  label: string;
  value: string;
  original?: string;
}

export interface DetailExam {
  confirmed: boolean;
  type: string;
  /** Confidence in percent (0–100). */
  confidence: number;
  sourceLabel: string;
  evidence: string[];
}

export interface LessonDetail {
  timeRange: string;
  durationMinutes: number;
  periodCount: number;
  statusLabel: string;
  subjectShort?: string;
  originalSubject?: string;
  fields: DetailField[];
  badges: BlockBadge[];
  changes: string[];
  notes: string[];
  exam?: DetailExam;
  /** Raw WebUntis type/status codes for transparency, when supplied. */
  rawInfo?: string;
}

function statusLabel(lesson: Lesson): string {
  if (lesson.kind === "event") {
    return "Hinweis / Veranstaltung";
  }
  switch (lesson.status) {
    case "cancelled":
      return "Entfall";
    case "substitution":
      return "Vertretung";
    case "modified":
      return "Geändert";
    case "regular":
      return "Regulär";
    default:
      return "Unbekannt";
  }
}

function examSourceLabel(source: "webuntis" | "keyword" | "calendar"): string {
  switch (source) {
    case "webuntis":
      return "WebUntis";
    case "calendar":
      return "Kalender";
    default:
      return "Stichwort-Erkennung";
  }
}

function uniqueNotes(lesson: Lesson): string[] {
  const subject = lesson.subject.trim();
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of [lesson.infoText, ...lesson.notes]) {
    const text = (raw ?? "").trim();
    if (!text || text === subject || seen.has(text)) {
      continue;
    }
    seen.add(text);
    result.push(text);
  }
  return result;
}

function buildChanges(lesson: Lesson, config: ResolvedCardConfig): string[] {
  if (lesson.kind === "event") {
    return [];
  }
  const changes: string[] = [];
  const showTeacher = config.display.showTeacher;
  const showRoom = config.display.showRoom;

  if (lesson.status === "cancelled") {
    changes.push("Stunde entfällt – kein Unterricht");
  }
  if (lesson.changed.subject) {
    changes.push(
      lesson.originalSubject
        ? `Fach geändert: ${lesson.subject} statt ${lesson.originalSubject}`
        : "Fach geändert",
    );
  }
  if (lesson.changed.teacher) {
    const replacement =
      showTeacher && lesson.originalTeacher
        ? `${lesson.teacher ?? "–"} statt ${lesson.originalTeacher}`
        : undefined;
    changes.push(replacement ? `Lehrkraft geändert: ${replacement}` : "Lehrkraft geändert");
  }
  if (lesson.changed.room) {
    const replacement =
      showRoom && lesson.originalRoom
        ? `${lesson.room ?? "–"} statt ${lesson.originalRoom}`
        : undefined;
    changes.push(replacement ? `Raum geändert: ${replacement}` : "Raum geändert");
  }
  if (lesson.changed.time) {
    changes.push("Zeit geändert");
  }
  if (lesson.changed.additional) {
    changes.push("Zusatzstunde");
  }
  if (changes.length === 0 && lesson.status === "substitution") {
    changes.push("Als Vertretung eingetragen");
  }
  if (
    changes.length === 0 &&
    lesson.status === "modified" &&
    (lesson.rawStatus ?? "").toUpperCase() === "CHANGED"
  ) {
    changes.push("Von WebUntis als geändert markiert");
  }
  return changes;
}

/**
 * Builds the extended information shown when a lesson or notice is tapped.
 * Only data already supplied by WebUntis/calendar is shown — nothing is invented.
 */
export function buildLessonDetail(
  lesson: Lesson,
  presentation: LessonPresentation,
  config: ResolvedCardConfig,
): LessonDetail {
  const isEvent = lesson.kind === "event";
  const showTeacher = config.display.showTeacher;
  const showRoom = config.display.showRoom;

  const fields: DetailField[] = [];
  if (!isEvent && showTeacher && (lesson.teacher || lesson.originalTeacher)) {
    fields.push({
      key: "teacher",
      label: "Lehrkraft",
      value: lesson.teacher ?? "–",
      ...(lesson.changed.teacher && lesson.originalTeacher
        ? { original: lesson.originalTeacher }
        : {}),
    });
  }
  if (!isEvent && showRoom && (lesson.room || lesson.originalRoom)) {
    fields.push({
      key: "room",
      label: "Raum",
      value: lesson.room ?? "–",
      ...(lesson.changed.room && lesson.originalRoom ? { original: lesson.originalRoom } : {}),
    });
  }
  fields.push({ key: "status", label: "Status", value: statusLabel(lesson) });

  const subjectShort =
    lesson.subjectShort && lesson.subjectShort !== lesson.subject ? lesson.subjectShort : undefined;
  const originalSubject =
    !isEvent && lesson.changed.subject ? lesson.originalSubject : undefined;

  let exam: DetailExam | undefined;
  if (lesson.exam && config.display.showExamIndicators) {
    exam = {
      confirmed: lesson.exam.confirmed,
      type: lesson.exam.type,
      confidence: Math.round(lesson.exam.confidence * 100),
      sourceLabel: examSourceLabel(lesson.exam.source),
      evidence: [...lesson.exam.evidence],
    };
  }

  const rawInfo = [lesson.rawType, lesson.rawStatus].filter(Boolean).join(" / ");
  const durationMinutes = Math.max(0, lesson.endMinutes - lesson.startMinutes);

  return {
    timeRange: `${minutesToTime(lesson.startMinutes)} – ${minutesToTime(lesson.endMinutes)}`,
    durationMinutes,
    periodCount: lesson.periodCount,
    statusLabel: statusLabel(lesson),
    ...(subjectShort ? { subjectShort } : {}),
    ...(originalSubject ? { originalSubject } : {}),
    fields,
    badges: presentation.badges.map((badge) => ({ ...badge })),
    changes: buildChanges(lesson, config),
    notes: uniqueNotes(lesson),
    ...(exam ? { exam } : {}),
    ...(rawInfo ? { rawInfo } : {}),
  };
}
