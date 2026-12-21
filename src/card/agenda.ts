import type { ChildDayView, ResolvedCardConfig } from "../data/types";
import { sortAgendaEntries } from "../data/day-status";
import { buildLessonPresentation, type LessonPresentation } from "./presentation";

export interface AgendaEntry {
  lesson: ChildDayView["lessons"][number];
  presentation: LessonPresentation;
  current: boolean;
  next: boolean;
  number?: number;
}

/**
 * Builds the data for the mobile-friendly chronological list per child.
 * Cancelled and event entries stay visible, just like on the timeline.
 */
export function buildAgendaEntries(
  view: ChildDayView,
  config: ResolvedCardConfig,
  nowMinutes: number,
  isToday: boolean,
): AgendaEntry[] {
  const entries = sortAgendaEntries([...view.lessons, ...view.notices]);
  const numbers = new Map<number, number>();
  [...new Set(entries.map((entry) => entry.startMinutes))]
    .sort((a, b) => a - b)
    .forEach((minute, index) => numbers.set(minute, index + 1));

  const nextStart = isToday
    ? entries.find(
        (entry) =>
          entry.kind === "lesson" &&
          entry.status !== "cancelled" &&
          entry.startMinutes > nowMinutes,
      )?.startMinutes
    : undefined;

  return entries.map((lesson) => {
    const activeLesson = lesson.kind === "lesson" && lesson.status !== "cancelled";
    const current =
      isToday &&
      activeLesson &&
      lesson.startMinutes <= nowMinutes &&
      nowMinutes < lesson.endMinutes;
    const next =
      isToday &&
      activeLesson &&
      nextStart !== undefined &&
      lesson.startMinutes === nextStart;
    const number = config.display.showLessonNumber
      ? numbers.get(lesson.startMinutes)
      : undefined;
    return {
      lesson,
      presentation: buildLessonPresentation(lesson, config),
      current,
      next,
      ...(number !== undefined ? { number } : {}),
    };
  });
}
