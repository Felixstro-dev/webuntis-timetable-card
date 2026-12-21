import type { ChangedFields, RawGridEntry, RawPosition, RawResource } from "../data/types";
import {
  isAdditionalEntry,
  isCancelledEntry,
  isChangedEntry,
} from "./cancellation-detector";

export type ResourceType = "SUBJECT" | "TEACHER" | "ROOM" | "INFO" | "CLASS";

export interface ResourceSet {
  current: RawResource[];
  removed: RawResource[];
  added: RawResource[];
}

const POSITION_KEYS = [
  "position1",
  "position2",
  "position3",
  "position4",
  "position5",
  "position6",
  "position7",
] as const;

export function getEntryPositions(entry: RawGridEntry): RawPosition[] {
  const positions: RawPosition[] = [];
  for (const key of POSITION_KEYS) {
    const value = entry[key];
    if (Array.isArray(value)) {
      positions.push(...value);
    }
  }
  return positions;
}

export function collectResources(entry: RawGridEntry, type: ResourceType): ResourceSet {
  const current: RawResource[] = [];
  const removed: RawResource[] = [];
  const added: RawResource[] = [];

  for (const position of getEntryPositions(entry)) {
    const cur = position.current ?? undefined;
    const old = position.removed ?? undefined;
    if (cur && (cur.type ?? "").toUpperCase() === type) {
      current.push(cur);
      if ((cur.status ?? "").toUpperCase() === "ADDED") {
        added.push(cur);
      }
    }
    if (old && (old.type ?? "").toUpperCase() === type) {
      removed.push(old);
    }
  }

  return { current, removed, added };
}

function uniqueNames(resources: RawResource[]): string[] {
  const names = resources
    .map((item) => (item.longName || item.shortName || item.displayName || "").trim())
    .filter(Boolean);
  return Array.from(new Set(names));
}

function diffNames(current: string[], original: string[]): boolean {
  if (original.length === 0) {
    return false;
  }
  const currentKey = [...current].sort().join("|");
  const originalKey = [...original].sort().join("|");
  return currentKey !== originalKey;
}

export interface SubstitutionDetection {
  status: "regular" | "substitution" | "cancelled" | "modified" | "unknown";
  changed: ChangedFields;
  originalSubject?: string;
  originalTeacher?: string;
  originalRoom?: string;
}

/**
 * Determines the normalized status while keeping WebUntis' detailed changes.
 * A pure room change is deliberately classified as "modified", never as a
 * substitution. Missing original values are not invented.
 */
export function detectSubstitution(entry: RawGridEntry): SubstitutionDetection {
  const changed: ChangedFields = {
    subject: false,
    teacher: false,
    room: false,
    time: Boolean(entry.moved),
    additional: isAdditionalEntry(entry),
  };

  if (isCancelledEntry(entry)) {
    return { status: "cancelled", changed };
  }

  const subjects = collectResources(entry, "SUBJECT");
  const teachers = collectResources(entry, "TEACHER");
  const rooms = collectResources(entry, "ROOM");

  const currentSubjects = uniqueNames(subjects.current);
  const currentTeachers = uniqueNames(teachers.current);
  const currentRooms = uniqueNames(rooms.current);

  const originalSubjects = uniqueNames(subjects.removed);
  const originalTeachers = uniqueNames(teachers.removed);
  const originalRooms = uniqueNames(rooms.removed);

  const subjectChanged =
    subjects.removed.length > 0 && diffNames(currentSubjects, originalSubjects);
  const teacherChanged =
    teachers.removed.length > 0 && diffNames(currentTeachers, originalTeachers);
  const roomChanged = rooms.removed.length > 0 && diffNames(currentRooms, originalRooms);

  changed.subject = subjectChanged;
  changed.teacher = teacherChanged;
  changed.room = roomChanged;

  const hasFieldChange = subjectChanged || teacherChanged || roomChanged;
  const rawStatus = (entry.status ?? "").toUpperCase();
  const isChanged = isChangedEntry(entry) || hasFieldChange || changed.time || changed.additional;

  if (!isChanged && rawStatus === "REGULAR") {
    return { status: "regular", changed };
  }

  if (!isChanged && rawStatus && rawStatus !== "REGULAR") {
    return { status: "unknown", changed };
  }

  // Teacher or subject changes are substitutions. A room-only change stays "modified".
  const status: SubstitutionDetection["status"] =
    subjectChanged || teacherChanged
      ? "substitution"
      : hasFieldChange || changed.time || changed.additional || isChanged
        ? "modified"
        : "regular";

  // Substitution text supplied by WebUntis can mark a substitution even when
  // only a room changed in the structured fields.
  if (status === "modified" && (entry.substitutionText ?? "").trim().length > 0) {
    // Keep room-only changes as modified unless WebUntis explicitly removed a teacher/subject.
    // The substitution text is displayed as information, not used to override room-only changes.
  }

  return {
    status,
    changed,
    originalSubject: originalSubjects.length ? originalSubjects.join(", ") : undefined,
    originalTeacher: originalTeachers.length ? originalTeachers.join(", ") : undefined,
    originalRoom: originalRooms.length ? originalRooms.join(", ") : undefined,
  };
}

export function statusFromRawEntry(entry: RawGridEntry): SubstitutionDetection["status"] {
  return detectSubstitution(entry).status;
}

export function currentValue(resources: RawResource[], separator = ", "): string | undefined {
  const names = uniqueNames(resources);
  return names.length ? names.join(separator) : undefined;
}

export function resourceInfoText(resources: RawResource[]): string | undefined {
  const names = uniqueNames(resources);
  return names.length ? names.join(", ") : undefined;
}
