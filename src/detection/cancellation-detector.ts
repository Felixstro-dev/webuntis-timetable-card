import type { RawGridEntry } from "../data/types";

/**
 * WebUntis marks cancelled lessons with status CANCELLED. Some exports use
 * lower-case values, so the check stays defensive.
 */
export function isCancelledEntry(entry: RawGridEntry): boolean {
  return (entry.status ?? "").toUpperCase() === "CANCELLED";
}

export function isAdditionalEntry(entry: RawGridEntry): boolean {
  return (entry.status ?? "").toUpperCase() === "ADDITIONAL";
}

export function isChangedEntry(entry: RawGridEntry): boolean {
  return (entry.status ?? "").toUpperCase() === "CHANGED";
}

export function isExamEntry(entry: RawGridEntry): boolean {
  return (entry.type ?? "").toUpperCase() === "EXAM";
}
