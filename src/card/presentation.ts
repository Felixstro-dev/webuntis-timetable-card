import type { Lesson, ResolvedCardConfig } from "../data/types";
import { formatLessonTime } from "../data/timeline";
import { minutesToTime } from "../data/time";

export const INFO_COLOR = "var(--wtc-info)";

export interface BlockBadge {
  label: string;
  color: string;
  title?: string;
}

export interface MetaPart {
  kind: "teacher" | "room";
  current?: string;
  original?: string;
}

export interface LessonPresentation {
  color: string;
  badges: BlockBadge[];
  meta: MetaPart[];
  originalSubject?: string;
  detail?: string;
  tooltip: string;
  ariaLabel: string;
  isEvent: boolean;
  isCancelled: boolean;
  isExam: boolean;
}

/**
 * Derives everything the visual block needs from normalized data. Originals
 * are only rendered when WebUntis actually supplied an original resource.
 */
export function buildLessonPresentation(
  lesson: Lesson,
  config: ResolvedCardConfig,
): LessonPresentation {
  const colors = config.statusColors;
  const isEvent = lesson.kind === "event";
  const isCancelled = lesson.status === "cancelled";
  const isExam = Boolean(lesson.exam) && config.display.showExamIndicators;

  const badges: BlockBadge[] = [];
  let color: string;

  if (isEvent) {
    color = INFO_COLOR;
    badges.push({ label: "Info", color: INFO_COLOR });
  } else {
    if (isCancelled) {
      color = colors.cancelled;
    } else if (isExam) {
      color = colors.exam;
    } else if (lesson.status === "substitution") {
      color = colors.substitution;
    } else if (lesson.status === "modified") {
      color = colors.modified;
    } else {
      color = colors.regular;
    }

    if (lesson.exam && config.display.showExamIndicators) {
      const exam = lesson.exam;
      badges.push({
        label: exam.confirmed ? "Prüfung" : "Prüfung?",
        color: colors.exam,
        title: exam.confirmed
          ? `Von WebUntis als Prüfung markiert (${exam.type})`
          : `Prüfungsverdacht (${Math.round(exam.confidence * 100)} %): ${exam.evidence.join(", ") || exam.type}`,
      });
    }

    if (isCancelled) {
      badges.push({ label: "Entfall", color: colors.cancelled });
    } else if (lesson.status === "substitution") {
      const parts: string[] = [];
      if (lesson.changed.subject) {
        parts.push("Fach geändert");
      }
      if (lesson.changed.teacher) {
        parts.push("Lehrkraft geändert");
      }
      if (lesson.changed.room) {
        parts.push("Raum geändert");
      }
      if (lesson.changed.time) {
        parts.push("Zeit geändert");
      }
      badges.push({
        label: "Vertretung",
        color: colors.substitution,
        ...(parts.length ? { title: parts.join(", ") } : {}),
      });
    } else if (lesson.status === "modified") {
      const roomOnly = lesson.changed.room && !lesson.changed.subject && !lesson.changed.teacher;
      const parts: string[] = [];
      if (lesson.changed.time) {
        parts.push("Zeit geändert");
      }
      if (lesson.changed.additional) {
        parts.push("Zusatzstunde");
      }
      if (roomOnly) {
        parts.push("Raum geändert");
      }
      if (parts.length === 0) {
        if (lesson.changed.subject) {
          parts.push("Fach geändert");
        }
        if (lesson.changed.teacher) {
          parts.push("Lehrkraft geändert");
        }
        if (lesson.changed.room) {
          parts.push("Raum geändert");
        }
      }
      if (parts.length === 0 && (lesson.rawStatus ?? "").toUpperCase() === "CHANGED") {
        parts.push("Von WebUntis als geändert markiert");
      }
      badges.push({
        label: roomOnly ? "Raumwechsel" : "Geändert",
        color: colors.modified,
        ...(parts.length ? { title: parts.join(", ") } : {}),
      });
    }
  }

  const meta: MetaPart[] = [];
  if (!isEvent) {
    const teacherParts = config.display.showTeacher && (lesson.teacher || lesson.originalTeacher);
    if (teacherParts) {
      meta.push({
        kind: "teacher",
        ...(lesson.teacher ? { current: lesson.teacher } : {}),
        ...(lesson.changed.teacher && lesson.originalTeacher
          ? { original: lesson.originalTeacher }
          : {}),
      });
    }
    const roomParts = config.display.showRoom && (lesson.room || lesson.originalRoom);
    if (roomParts) {
      meta.push({
        kind: "room",
        ...(lesson.room ? { current: lesson.room } : {}),
        ...(lesson.changed.room && lesson.originalRoom ? { original: lesson.originalRoom } : {}),
      });
    }
  }

  const originalSubject =
    !isEvent && lesson.changed.subject ? lesson.originalSubject : undefined;

  let detail: string | undefined;
  if (!isEvent && lesson.infoText && lesson.infoText !== lesson.subject) {
    detail = lesson.infoText;
  }

  const displayTime = formatLessonTime(lesson);
  const metaText = meta
    .map((part) => {
      const current = part.current ?? "–";
      return part.original ? `${current} statt ${part.original}` : current;
    })
    .join(" · ");

  const tooltipLines: string[] = [
    `${lesson.subject} · ${displayTime}${lesson.periodCount ? ` · ${lesson.periodCount} Std.` : ""}`,
  ];
  if (isEvent) {
    tooltipLines.push("Hinweis / Veranstaltung (kein Unterricht)");
  }
  for (const badge of badges) {
    if (badge.title) {
      tooltipLines.push(`${badge.label}: ${badge.title}`);
    } else if (!isEvent) {
      tooltipLines.push(badge.label);
    }
  }
  if (originalSubject) {
    tooltipLines.push(`Fach: ${lesson.subject} statt ${originalSubject}`);
  }
  if (metaText) {
    tooltipLines.push(metaText);
  }
  if (detail) {
    tooltipLines.push(detail);
  }
  if (!isEvent) {
    tooltipLines.push(
      `Raw: ${lesson.rawType ?? "?"} / ${lesson.rawStatus ?? "?"}`,
    );
  }

  return {
    color,
    badges,
    meta,
    ...(originalSubject ? { originalSubject } : {}),
    ...(detail ? { detail } : {}),
    tooltip: tooltipLines.join("\n"),
    ariaLabel: tooltipLines.join(", "),
    isEvent,
    isCancelled,
    isExam,
  };
}

export function formatSchoolEndTime(minutes: number | undefined): string | undefined {
  return minutes === undefined ? undefined : minutesToTime(minutes);
}
