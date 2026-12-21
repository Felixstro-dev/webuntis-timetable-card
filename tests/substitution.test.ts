import { describe, expect, it } from "vitest";
import {
  isAdditionalEntry,
  isCancelledEntry,
  isChangedEntry,
  isExamEntry,
} from "../src/detection/cancellation-detector";
import {
  collectResources,
  currentValue,
  detectSubstitution,
  getEntryPositions,
  resourceInfoText,
  statusFromRawEntry,
} from "../src/detection/substitution-detector";
import type { RawGridEntry } from "../src/data/types";
import { entry, pos, resource } from "./fixtures";

function raw(overrides: Partial<RawGridEntry>): RawGridEntry {
  return {
    duration: { start: "2026-12-21T08:00:00.000+01:00", end: "2026-12-21T08:45:00.000+01:00" },
    type: "NORMAL_TEACHING_PERIOD",
    status: "REGULAR",
    ...overrides,
  };
}

describe("cancellation / status predicates", () => {
  it("detects cancelled, additional, changed and exam entries case-insensitively", () => {
    expect(isCancelledEntry(raw({ status: "CANCELLED" }))).toBe(true);
    expect(isCancelledEntry(raw({ status: "cancelled" }))).toBe(true);
    expect(isCancelledEntry(raw({ status: "CHANGED" }))).toBe(false);
    expect(isCancelledEntry(raw({ status: undefined }))).toBe(false);

    expect(isAdditionalEntry(raw({ status: "ADDITIONAL" }))).toBe(true);
    expect(isAdditionalEntry(raw({ status: "additional" }))).toBe(true);
    expect(isAdditionalEntry(raw({ status: "REGULAR" }))).toBe(false);

    expect(isChangedEntry(raw({ status: "CHANGED" }))).toBe(true);
    expect(isChangedEntry(raw({ status: "changed" }))).toBe(true);
    expect(isChangedEntry(raw({ status: "REGULAR" }))).toBe(false);

    expect(isExamEntry(raw({ type: "EXAM" }))).toBe(true);
    expect(isExamEntry(raw({ type: "exam" }))).toBe(true);
    expect(isExamEntry(raw({ type: "EVENT" }))).toBe(false);
  });
});

describe("resource collection", () => {
  it("collects resources by type across all positions and tracks added/removed", () => {
    const rawEntry = raw({
      position1: [pos(resource("TEACHER", "Neu", "ADDED"), resource("TEACHER", "Alt", "REMOVED"))],
      position4: [pos(resource("TEACHER", "Zweit"))],
      position7: [pos(resource("ROOM", "Raum"))],
    });
    expect(getEntryPositions(rawEntry)).toHaveLength(3);
    const teachers = collectResources(rawEntry, "TEACHER");
    expect(teachers.current.map((item) => item.longName)).toEqual(["Neu", "Zweit"]);
    expect(teachers.removed.map((item) => item.longName)).toEqual(["Alt"]);
    expect(teachers.added.map((item) => item.longName)).toEqual(["Neu"]);
    expect(collectResources(rawEntry, "SUBJECT")).toEqual({ current: [], removed: [], added: [] });
  });

  it("deduplicates names and falls back between longName, shortName and displayName", () => {
    expect(
      currentValue([
        resource("TEACHER", "Weber"),
        resource("TEACHER", "Weber"),
        { type: "TEACHER", shortName: "Kurz" },
        { type: "TEACHER", displayName: "Anzeige" },
        { type: "TEACHER", longName: "  " },
      ]),
    ).toBe("Weber, Kurz, Anzeige");
    expect(currentValue([])).toBeUndefined();
    expect(resourceInfoText([resource("INFO", "Hinweis")])).toBe("Hinweis");
  });

  it("returns an empty list when an entry has no positions", () => {
    expect(getEntryPositions(raw({}))).toEqual([]);
  });
});

describe("detectSubstitution", () => {
  it("classifies unchanged regular entries as regular", () => {
    const result = detectSubstitution(
      raw({
        position1: [pos(resource("SUBJECT", "Mathematik"))],
        position2: [pos(resource("TEACHER", "Weber"))],
        position3: [pos(resource("ROOM", "R101"))],
      }),
    );
    expect(result).toEqual({
      status: "regular",
      changed: { subject: false, teacher: false, room: false, time: false, additional: false },
    });
  });

  it("classifies teacher replacement as substitution and keeps the original", () => {
    const result = detectSubstitution(
      raw({
        status: "CHANGED",
        position1: [pos(resource("TEACHER", "Schulte", "ADDED"), resource("TEACHER", "Krüger", "REMOVED"))],
        position2: [pos(resource("SUBJECT", "Physik"))],
        position3: [pos(resource("ROOM", "Physiksaal"))],
      }),
    );
    expect(result.status).toBe("substitution");
    expect(result.changed.teacher).toBe(true);
    expect(result.originalTeacher).toBe("Krüger");
    expect(result.originalSubject).toBeUndefined();
    expect(result.originalRoom).toBeUndefined();
  });

  it("detects subject replacement even when the subject stays in the same position", () => {
    const result = detectSubstitution(
      raw({
        status: "CHANGED",
        position1: [pos(resource("SUBJECT", "Vertretung", "ADDED"), resource("SUBJECT", "Kunst", "REMOVED"))],
      }),
    );
    expect(result.status).toBe("substitution");
    expect(result.changed.subject).toBe(true);
    expect(result.originalSubject).toBe("Kunst");
  });

  it("classifies a pure room change as modified, never as substitution", () => {
    const result = detectSubstitution(
      raw({
        status: "CHANGED",
        position1: [pos(resource("ROOM", "Raum 202", "ADDED"), resource("ROOM", "Raum 101", "REMOVED"))],
        position2: [pos(resource("TEACHER", "Weber"))],
        substitutionText: "Raumänderung",
      }),
    );
    expect(result.status).toBe("modified");
    expect(result.changed).toEqual({
      subject: false,
      teacher: false,
      room: true,
      time: false,
      additional: false,
    });
    expect(result.originalRoom).toBe("Raum 101");
    expect(result.originalTeacher).toBeUndefined();
  });

  it("keeps modified for time changes, additional lessons and CHANGED without originals", () => {
    expect(detectSubstitution(raw({ moved: { from: "08:00" } })).status).toBe("modified");
    expect(detectSubstitution(raw({ moved: { from: "08:00" } })).changed.time).toBe(true);
    expect(detectSubstitution(raw({ status: "ADDITIONAL" })).status).toBe("modified");
    expect(detectSubstitution(raw({ status: "ADDITIONAL" })).changed.additional).toBe(true);
    expect(detectSubstitution(raw({ status: "CHANGED" })).status).toBe("modified");
  });

  it("lets cancellation win over substitutions", () => {
    const result = detectSubstitution(
      raw({
        status: "CANCELLED",
        position1: [pos(resource("TEACHER", "Neu", "ADDED"), resource("TEACHER", "Alt", "REMOVED"))],
      }),
    );
    expect(result.status).toBe("cancelled");
    expect(statusFromRawEntry(raw({ status: "cancelled" }))).toBe("cancelled");
  });

  it("does not report a change when the removed name equals the current name", () => {
    const result = detectSubstitution(
      raw({
        status: "CHANGED",
        position1: [pos(resource("TEACHER", "Weber", "ADDED"), resource("TEACHER", "Weber", "REMOVED"))],
      }),
    );
    expect(result.changed.teacher).toBe(false);
    expect(result.status).toBe("modified");
    expect(result.originalTeacher).toBe("Weber");
  });

  it("ignores unknown non-regular statuses without concrete changes as unknown", () => {
    const result = detectSubstitution(raw({ status: "ADDED" }));
    expect(result.status).toBe("unknown");
    const cancelled = detectSubstitution(entry({
      date: "2026-12-21",
      start: "08:00",
      end: "08:45",
      status: "CANCELLED",
      subject: "Deutsch",
    }));
    expect(cancelled.status).toBe("cancelled");
  });
});
