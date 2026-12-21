import type { ChildDayView, Lesson } from "./types";
import { formatLessonTime } from "./timeline";
import { minutesToTime } from "./time";

export interface DaySummary {
  exams: number;
  confirmedExams: number;
  changes: number;
  cancelled: number;
  errors: number;
  hasEntries: boolean;
  holiday?: string;
}

/** Aggregates the indicators shown on a day tab across all children. */
export function summarizeDayViews(views: ChildDayView[]): DaySummary {
  let exams = 0;
  let confirmedExams = 0;
  let changes = 0;
  let cancelled = 0;
  let errors = 0;
  let hasEntries = false;
  let holiday: string | undefined;

  for (const view of views) {
    const lessons = view.lessons;
    if (lessons.length > 0 || view.notices.length > 0) {
      hasEntries = true;
    }
    if (view.error && !view.loading && lessons.length === 0 && view.notices.length === 0) {
      errors += 1;
    }
    if (!holiday && view.holiday) {
      holiday = view.holiday;
    }
    for (const lesson of lessons) {
      if (lesson.exam) {
        exams += 1;
        if (lesson.exam.confirmed) {
          confirmedExams += 1;
        }
      }
      if (lesson.status === "cancelled") {
        cancelled += 1;
      }
      if (lesson.status !== "regular") {
        changes += 1;
      }
    }
  }

  return {
    exams,
    confirmedExams,
    changes,
    cancelled,
    errors,
    hasEntries,
    ...(holiday ? { holiday } : {}),
  };
}

export interface CurrentNextInfo {
  current?: Lesson;
  next?: Lesson;
  text: string;
  tooltip: string;
}

function lessonSummary(lesson: Lesson): string {
  return [
    lesson.subject,
    formatLessonTime(lesson),
    lesson.teacher,
    lesson.room,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Describes the lesson running right now and the next upcoming active lesson.
 * Cancelled lessons and notices are ignored. Returns undefined when neither a
 * current nor an upcoming lesson exists (for example after the school day).
 */
export function describeCurrentNext(
  lessons: Lesson[],
  nowMinutes: number,
): CurrentNextInfo | undefined {
  const active = lessons
    .filter((lesson) => lesson.kind === "lesson" && lesson.status !== "cancelled")
    .sort(
      (a, b) =>
        a.startMinutes - b.startMinutes ||
        a.endMinutes - b.endMinutes ||
        a.subject.localeCompare(b.subject, "de"),
    );
  if (active.length === 0) {
    return undefined;
  }

  const current = active.find(
    (lesson) => lesson.startMinutes <= nowMinutes && nowMinutes < lesson.endMinutes,
  );
  const next = active.find((lesson) => lesson.startMinutes > nowMinutes);
  if (!current && !next) {
    return undefined;
  }

  const text = current
    ? `Jetzt: ${current.subject} bis ${minutesToTime(current.endMinutes)}${
        next ? ` · danach ${next.subject} ${minutesToTime(next.startMinutes)}` : ""
      }`
    : `Als Nächstes: ${next?.subject ?? ""} ${minutesToTime(next?.startMinutes ?? 0)}`;

  const tooltipLines: string[] = [];
  if (current) {
    tooltipLines.push(`Jetzt: ${lessonSummary(current)}`);
  }
  if (next) {
    tooltipLines.push(`Danach: ${lessonSummary(next)}`);
  }

  return {
    ...(current ? { current } : {}),
    ...(next ? { next } : {}),
    text,
    tooltip: tooltipLines.join("\n"),
  };
}

/** Chronological order used by the mobile agenda view. */
export function sortAgendaEntries(entries: Lesson[]): Lesson[] {
  return [...entries].sort(
    (a, b) =>
      a.startMinutes - b.startMinutes ||
      a.endMinutes - b.endMinutes ||
      a.subject.localeCompare(b.subject, "de") ||
      a.id.localeCompare(b.id),
  );
}
