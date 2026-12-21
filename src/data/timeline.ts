import type { Lesson } from "./types";
import { minutesToTime } from "./time";

export interface TimelineBounds {
  startMinutes: number;
  endMinutes: number;
}

export interface TimelineOptions {
  /** Minutes added before the first and after the last entry. */
  padMinutes?: number;
  /** Bounds are expanded outwards to a multiple of this value. */
  roundMinutes?: number;
  /** Fallback window used when there are no entries at all. */
  defaultStartMinutes?: number;
  defaultEndMinutes?: number;
  /** Optional fixed window (e.g. 07:30) that the bounds are expanded to cover. */
  fixedStartMinutes?: number;
  fixedEndMinutes?: number;
}

export const DEFAULT_TIMELINE_START = 7 * 60 + 30; // 07:30
export const DEFAULT_TIMELINE_END = 13 * 60 + 30; // 13:30
export const DEFAULT_MINUTE_HEIGHT = 1.0;
export const COMPACT_MINUTE_HEIGHT = 0.82;

function roundDown(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

function roundUp(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

/**
 * Computes the shared vertical time window for one day. The window is derived
 * from real lesson start/end times so that days with few lessons stay compact
 * instead of showing large empty areas. Cancelled lessons stay in the window
 * because they are still displayed in the timeline.
 */
export function computeTimelineBounds(
  entries: Lesson[],
  options: TimelineOptions = {},
): TimelineBounds {
  const pad = options.padMinutes ?? 10;
  const round = Math.max(1, options.roundMinutes ?? 15);
  const defaultStart = options.defaultStartMinutes ?? DEFAULT_TIMELINE_START;
  const defaultEnd = options.defaultEndMinutes ?? DEFAULT_TIMELINE_END;
  const fixedStart = options.fixedStartMinutes;
  const fixedEnd = options.fixedEndMinutes;

  const withFixed = (startMinutes: number, endMinutes: number): TimelineBounds => {
    let start = Math.max(0, Math.min(24 * 60, startMinutes));
    let end = Math.max(0, Math.min(24 * 60, endMinutes));
    if (fixedStart !== undefined) {
      start = Math.min(start, Math.max(0, Math.min(24 * 60, fixedStart)));
    }
    if (fixedEnd !== undefined) {
      end = Math.max(end, Math.max(0, Math.min(24 * 60, fixedEnd)));
    }
    if (end <= start) {
      end = Math.min(24 * 60, start + 30);
      if (end <= start) {
        start = Math.max(0, end - 30);
      }
    }
    return { startMinutes: start, endMinutes: end };
  };

  if (entries.length === 0) {
    return fixedStart !== undefined && fixedEnd !== undefined
      ? withFixed(fixedStart, fixedEnd)
      : withFixed(defaultStart, defaultEnd);
  }

  let earliest = Number.POSITIVE_INFINITY;
  let latest = Number.NEGATIVE_INFINITY;
  for (const entry of entries) {
    if (Number.isFinite(entry.startMinutes)) {
      earliest = Math.min(earliest, entry.startMinutes);
    }
    if (Number.isFinite(entry.endMinutes)) {
      latest = Math.max(latest, entry.endMinutes);
    }
  }
  if (!Number.isFinite(earliest) || !Number.isFinite(latest)) {
    return withFixed(defaultStart, defaultEnd);
  }

  const startMinutes = Math.max(0, roundDown(earliest - pad, round));
  const endMinutes = Math.min(24 * 60, Math.max(startMinutes + round, roundUp(latest + pad, round)));
  return withFixed(startMinutes, endMinutes);
}

export interface TimelineTick {
  minute: number;
  /** Whole-hour or label-step line that should be drawn stronger. */
  major: boolean;
  /** Whether the axis should print a text label for this tick. */
  label: boolean;
  top: number;
}

export function buildTimelineTicks(
  bounds: TimelineBounds,
  minuteHeight: number,
  options: { minorStep?: number; labelStep?: number } = {},
): TimelineTick[] {
  const minorStep = Math.max(1, options.minorStep ?? 15);
  const labelStep = Math.max(minorStep, options.labelStep ?? (bounds.endMinutes - bounds.startMinutes <= 270 ? 30 : 60));
  const first = roundUp(bounds.startMinutes, minorStep);
  const ticks: TimelineTick[] = [];
  for (let minute = first; minute <= bounds.endMinutes; minute += minorStep) {
    const label = minute % labelStep === 0;
    ticks.push({
      minute,
      major: minute % 60 === 0 || (labelStep === 30 && label),
      label,
      top: Math.round((minute - bounds.startMinutes) * minuteHeight * 100) / 100,
    });
  }
  return ticks;
}

export interface PositionedEntry {
  lesson: Lesson;
  /** 0-based track inside the overlap cluster. */
  column: number;
  /** Total number of tracks in the overlap cluster. */
  columns: number;
}

export interface OverlapLayout {
  entries: PositionedEntry[];
  maxColumns: number;
}

/**
 * Assigns side-by-side tracks to entries that overlap in time. Entries that
 * only touch (one ends when the next starts) are not treated as overlapping.
 * Clusters are laid out independently so a single overlap does not shrink
 * unrelated lessons later in the day.
 */
export function layoutOverlaps(entries: Lesson[]): OverlapLayout {
  const sorted = [...entries].sort(
    (a, b) =>
      a.startMinutes - b.startMinutes ||
      b.endMinutes - a.endMinutes ||
      a.id.localeCompare(b.id),
  );

  const positioned: PositionedEntry[] = [];
  let maxColumns = 0;

  type ClusterItem = { lesson: Lesson; column: number };
  let cluster: ClusterItem[] = [];
  let clusterEnd = Number.NEGATIVE_INFINITY;
  const trackEnds: number[] = [];

  const flush = (): void => {
    if (cluster.length === 0) {
      return;
    }
    const columns = Math.max(1, trackEnds.length);
    maxColumns = Math.max(maxColumns, columns);
    for (const item of cluster) {
      positioned.push({ lesson: item.lesson, column: item.column, columns });
    }
    cluster = [];
    trackEnds.length = 0;
    clusterEnd = Number.NEGATIVE_INFINITY;
  };

  for (const lesson of sorted) {
    if (cluster.length > 0 && lesson.startMinutes >= clusterEnd) {
      flush();
    }
    // Entries are sorted by start, so a new cluster begins once the current one
    // has ended. `clusterEnd` is the largest end time seen in the cluster.
    let column = trackEnds.findIndex((end) => end <= lesson.startMinutes);
    if (column === -1) {
      column = trackEnds.length;
      trackEnds.push(lesson.endMinutes);
    } else {
      trackEnds[column] = lesson.endMinutes;
    }
    cluster.push({ lesson, column });
    clusterEnd = Math.max(clusterEnd, lesson.endMinutes);
  }
  flush();

  positioned.sort(
    (a, b) =>
      a.lesson.startMinutes - b.lesson.startMinutes ||
      a.column - b.column ||
      a.lesson.id.localeCompare(b.lesson.id),
  );

  return { entries: positioned, maxColumns };
}

export interface TimelineBlockGeometry {
  top: number;
  height: number;
  leftPercent: number;
  widthPercent: number;
}

export function blockGeometry(
  lesson: Lesson,
  bounds: TimelineBounds,
  minuteHeight: number,
  columns: number,
  column: number,
): TimelineBlockGeometry {
  const safeColumns = Math.max(1, columns);
  return {
    top: Math.round((lesson.startMinutes - bounds.startMinutes) * minuteHeight * 100) / 100,
    height: Math.round((lesson.endMinutes - lesson.startMinutes) * minuteHeight * 100) / 100,
    leftPercent: Math.round((column / safeColumns) * 10000) / 100,
    widthPercent: Math.round((1 / safeColumns) * 10000) / 100,
  };
}

/**
 * Vertical position of the current-time marker. Returns undefined when the
 * selected day is not today or the current time lies outside the visible window.
 */
export function nowLineTop(
  selectedDate: string,
  today: string,
  nowMinutes: number,
  bounds: TimelineBounds,
  minuteHeight: number,
): number | undefined {
  if (selectedDate !== today) {
    return undefined;
  }
  if (nowMinutes < bounds.startMinutes || nowMinutes > bounds.endMinutes) {
    return undefined;
  }
  return Math.round((nowMinutes - bounds.startMinutes) * minuteHeight * 100) / 100;
}

export function formatLessonTime(lesson: Pick<Lesson, "startMinutes" | "endMinutes">): string {
  return `${minutesToTime(lesson.startMinutes)}–${minutesToTime(lesson.endMinutes)}`;
}
