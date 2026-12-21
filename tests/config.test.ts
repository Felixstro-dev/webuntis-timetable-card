import { describe, expect, it } from "vitest";
import { normalizeConfig, toEditableConfig } from "../src/config/schema";
import {
  DEFAULT_APPEARANCE_CONFIG,
  DEFAULT_CACHE_CONFIG,
  DEFAULT_DISPLAY_CONFIG,
  DEFAULT_EXAM_DETECTION_CONFIG,
  DEFAULT_STATUS_COLORS,
} from "../src/config/defaults";
import { DEFAULT_EXAM_KEYWORDS } from "../src/detection/exam-detector";
import { DEVICE_IDS } from "./fixtures";

const FULL_CONFIG = {
  type: "custom:webuntis-timetable-card",
  title: "Unser Tag",
  children: [
    {
      name: "Mia",
      device_id: DEVICE_IDS.mia,
      avatar: "/local/mia.png",
      accent: "#ff8800",
      messages_entity: "calendar.mia_untis_prufungen",
    },
    {
      name: "Lea",
      device_id: DEVICE_IDS.lea,
      avatar: "L",
    },
    {
      name: "Jonas",
      device_id: DEVICE_IDS.jonas,
    },
  ],
  display: {
    default_view: "week",
    default_layout: "agenda",
    show_teacher: false,
    show_room: false,
    show_current_time: false,
    show_school_end: false,
    show_exam_indicators: false,
    show_lesson_number: true,
    show_events: false,
  },
  cache: {
    timetable_ttl: 120,
    messages_ttl: 900,
    refresh_interval: 30,
  },
  appearance: {
    theme: "light",
    high_contrast: false,
    compact: true,
    accent: "#123456",
  },
  exam_detection: {
    enabled: false,
    keywords: ["Klassenarbeit", "Test", "Referat"],
    threshold: 0.7,
  },
  status_colors: {
    regular: "#111111",
    substitution: "#222222",
    cancelled: "#333333",
    exam: "#444444",
    modified: "#555555",
  },
};

describe("normalizeConfig — defaults", () => {
  it("fills in all defaults for an empty config", () => {
    const config = normalizeConfig({});
    expect(config).toEqual({
      type: "custom:webuntis-timetable-card",
      title: "Familien-Stundenplan",
      children: [],
      display: DEFAULT_DISPLAY_CONFIG,
      cache: DEFAULT_CACHE_CONFIG,
      appearance: DEFAULT_APPEARANCE_CONFIG,
      examDetection: { ...DEFAULT_EXAM_DETECTION_CONFIG, keywords: DEFAULT_EXAM_KEYWORDS },
      statusColors: DEFAULT_STATUS_COLORS,
    });
    expect(config.display.days).toBe(5);
  });

  it("tolerates non-object input and missing child arrays", () => {
    for (const input of [undefined, null, "text", 42, [], { children: "nope" }]) {
      const config = normalizeConfig(input);
      expect(config.children).toEqual([]);
      expect(config.title).toBe("Familien-Stundenplan");
    }
  });

  it("keeps an empty title as default and trims whitespace", () => {
    expect(normalizeConfig({ title: "   " }).title).toBe("Familien-Stundenplan");
    expect(normalizeConfig({ title: "  Mein Plan  " }).title).toBe("Mein Plan");
  });
});

describe("normalizeConfig — children", () => {
  it("normalizes child entries and keeps optional fields only when valid", () => {
    const config = normalizeConfig(FULL_CONFIG);
    expect(config.children).toEqual([
      {
        id: DEVICE_IDS.mia,
        name: "Mia",
        deviceId: DEVICE_IDS.mia,
        avatar: "/local/mia.png",
        accent: "#ff8800",
        messagesEntity: "calendar.mia_untis_prufungen",
      },
      {
        id: DEVICE_IDS.lea,
        name: "Lea",
        deviceId: DEVICE_IDS.lea,
        avatar: "L",
      },
      {
        id: DEVICE_IDS.jonas,
        name: "Jonas",
        deviceId: DEVICE_IDS.jonas,
      },
    ]);
  });

  it("supports camelCase aliases and falls back to readable names", () => {
    const config = normalizeConfig({
      children: [
        { name: "Kind", deviceId: "abc", messagesEntity: "calendar.x" },
        { device_id: "only-id" },
        { name: "Nur Name" },
        { name: "Mit ID", id: "custom-id", device_id: "d1" },
      ],
    });
    expect(config.children.map((child) => [child.id, child.name, child.deviceId, child.messagesEntity])).toEqual([
      ["abc", "Kind", "abc", "calendar.x"],
      ["only_id", "only-id", "only-id", undefined],
      ["nur_name", "Nur Name", "", undefined],
      ["custom-id", "Mit ID", "d1", undefined],
    ]);
  });

  it("creates unique ids for duplicate children", () => {
    const config = normalizeConfig({
      children: [
        { name: "A", device_id: "same" },
        { name: "B", device_id: "same" },
        { name: "C", device_id: "same" },
        { name: "D", id: "x" },
        { name: "E", id: "x" },
      ],
    });
    expect(config.children.map((child) => child.id)).toEqual(["same", "same_2", "same_3", "x", "x_2"]);
  });

  it("ignores invalid children, invalid accent colors and empty optional fields", () => {
    const config = normalizeConfig({
      children: [
        null,
        "string",
        42,
        { name: "Test", device_id: " d ", avatar: "  ", accent: "red", messages_entity: "" },
        { name: "Kurz", accent: "#abc" },
      ],
    });
    expect(config.children).toEqual([
      { id: "d", name: "Test", deviceId: "d" },
      { id: "kurz", name: "Kurz", deviceId: "", accent: "#abc" },
    ]);
  });

  it("handles non-Latin names without crashing id generation", () => {
    const config = normalizeConfig({ children: [{ name: "李雷" }, { name: "???" }] });
    expect(config.children[0].id).toBe("child_1");
    expect(config.children[1].id).toBe("child_2");
    expect(config.children[0].name).toBe("李雷");
  });
});

describe("normalizeConfig — sections and validation", () => {
  it("maps all display, cache, appearance, exam and colour options", () => {
    const config = normalizeConfig(FULL_CONFIG);
    expect(config.title).toBe("Unser Tag");
    expect(config.display).toEqual({
      days: 5,
      defaultView: "week",
      defaultLayout: "agenda",
      showTeacher: false,
      showRoom: false,
      showCurrentTime: false,
      showSchoolEnd: false,
      showExamIndicators: false,
      showLessonNumber: true,
      showEvents: false,
    });
    expect(config.cache).toEqual({ timetableTtl: 120, messagesTtl: 900, refreshInterval: 30 });
    expect(config.appearance).toEqual({
      theme: "light",
      highContrast: false,
      compact: true,
      accent: "#123456",
    });
    expect(config.examDetection).toEqual({
      enabled: false,
      keywords: ["Klassenarbeit", "Test", "Referat"],
      threshold: 0.7,
    });
    expect(config.statusColors).toEqual({
      regular: "#111111",
      substitution: "#222222",
      cancelled: "#333333",
      exam: "#444444",
      modified: "#555555",
    });
  });

  it("clamps numeric cache and threshold values and rejects wrong types", () => {
    const low = normalizeConfig({
      cache: { timetable_ttl: 1, messages_ttl: -5, refresh_interval: 0 },
      exam_detection: { threshold: 0.01 },
    });
    expect(low.cache).toEqual({ timetableTtl: 10, messagesTtl: 10, refreshInterval: 15 });
    expect(low.examDetection.threshold).toBe(0.1);

    const high = normalizeConfig({
      cache: { timetable_ttl: 999999, messages_ttl: 999999, refresh_interval: 999999 },
      exam_detection: { threshold: 5 },
    });
    expect(high.cache).toEqual({ timetableTtl: 86400, messagesTtl: 86400, refreshInterval: 3600 });
    expect(high.examDetection.threshold).toBe(1);

    const wrong = normalizeConfig({
      cache: { timetable_ttl: "60", messages_ttl: null, refresh_interval: Number.NaN },
      exam_detection: { threshold: "0.8" },
    });
    expect(wrong.cache).toEqual(DEFAULT_CACHE_CONFIG);
    expect(wrong.examDetection.threshold).toBe(DEFAULT_EXAM_DETECTION_CONFIG.threshold);
  });

  it("keeps days fixed at 5 regardless of config", () => {
    expect(normalizeConfig({ display: { days: 7 } }).display.days).toBe(5);
  });

  it("falls back for invalid colours and themes", () => {
    const config = normalizeConfig({
      appearance: { theme: "neon", accent: "blue" },
      status_colors: { regular: "#12", cancelled: "#ABCDEF", exam: "orange" },
    });
    expect(config.appearance.theme).toBe("dark");
    expect(config.appearance.accent).toBe(DEFAULT_APPEARANCE_CONFIG.accent);
    expect(config.statusColors.regular).toBe(DEFAULT_STATUS_COLORS.regular);
    expect(config.statusColors.cancelled).toBe("#ABCDEF");
    expect(config.statusColors.exam).toBe(DEFAULT_STATUS_COLORS.exam);
  });

  it("normalizes exam keywords: trims, drops empties, deduplicates, falls back on empty", () => {
    const deduped = normalizeConfig({
      exam_detection: { keywords: [" Test ", "Test", "", "  ", "Referat", 42 as unknown as string] },
    });
    expect(deduped.examDetection.keywords).toEqual(["Test", "Referat"]);

    const fallback = normalizeConfig({ exam_detection: { keywords: [] } });
    expect(fallback.examDetection.keywords).toEqual(DEFAULT_EXAM_KEYWORDS);
    const notArray = normalizeConfig({ exam_detection: { keywords: "Test" as unknown as string[] } });
    expect(notArray.examDetection.keywords).toEqual(DEFAULT_EXAM_KEYWORDS);
  });
});

describe("toEditableConfig", () => {
  it("produces the YAML-friendly shape with snake_case keys", () => {
    const editable = toEditableConfig(FULL_CONFIG);
    expect(editable).toEqual({
      type: "custom:webuntis-timetable-card",
      title: "Unser Tag",
      children: [
        {
          name: "Mia",
          device_id: DEVICE_IDS.mia,
          avatar: "/local/mia.png",
          accent: "#ff8800",
          messages_entity: "calendar.mia_untis_prufungen",
        },
        { name: "Lea", device_id: DEVICE_IDS.lea, avatar: "L" },
        { name: "Jonas", device_id: DEVICE_IDS.jonas },
      ],
      display: {
        days: 5,
        default_view: "week",
        default_layout: "agenda",
        show_teacher: false,
        show_room: false,
        show_current_time: false,
        show_school_end: false,
        show_exam_indicators: false,
        show_lesson_number: true,
        show_events: false,
        start_time: "",
        end_time: "",
      },
      cache: { timetable_ttl: 120, messages_ttl: 900, refresh_interval: 30 },
      appearance: { theme: "light", high_contrast: false, compact: true, accent: "#123456" },
      exam_detection: { enabled: false, keywords: ["Klassenarbeit", "Test", "Referat"], threshold: 0.7 },
      status_colors: {
        regular: "#111111",
        substitution: "#222222",
        cancelled: "#333333",
        exam: "#444444",
        modified: "#555555",
      },
    });
  });

  it("round-trips through normalizeConfig without losing values", () => {
    const editable = toEditableConfig(FULL_CONFIG);
    const normalized = normalizeConfig(editable);
    const again = toEditableConfig(normalized);
    expect(again).toEqual(editable);
    expect(normalized.children[0].deviceId).toBe(DEVICE_IDS.mia);
    expect(normalized.children[0].messagesEntity).toBe("calendar.mia_untis_prufungen");
  });

  it("fills defaults for minimal configs and omits unset child options", () => {
    const editable = toEditableConfig({ children: [{ name: "A", device_id: "dev" }] });
    expect(editable.title).toBe("Familien-Stundenplan");
    expect(editable.children).toEqual([{ name: "A", device_id: "dev" }]);
    expect(editable.cache).toEqual({
      timetable_ttl: DEFAULT_CACHE_CONFIG.timetableTtl,
      messages_ttl: DEFAULT_CACHE_CONFIG.messagesTtl,
      refresh_interval: DEFAULT_CACHE_CONFIG.refreshInterval,
    });
    expect(editable.exam_detection.keywords).toEqual(DEFAULT_EXAM_KEYWORDS);
    expect(editable.exam_detection.enabled).toBe(true);
  });

  it("does not share mutable arrays with the normalized config", () => {
    const editable = toEditableConfig(FULL_CONFIG);
    editable.exam_detection.keywords.push("Neu");
    expect(normalizeConfig(FULL_CONFIG).examDetection.keywords).toEqual([
      "Klassenarbeit",
      "Test",
      "Referat",
    ]);
  });
});

describe("display default layout", () => {
  it("defaults to automatic and accepts timeline or agenda", () => {
    expect(normalizeConfig({}).display.defaultLayout).toBe("auto");
    expect(toEditableConfig({}).display.default_layout).toBe("auto");
    expect(normalizeConfig({ display: { default_layout: "timeline" } }).display.defaultLayout).toBe(
      "timeline",
    );
    expect(normalizeConfig({ display: { default_layout: "agenda" } }).display.defaultLayout).toBe(
      "agenda",
    );
  });

  it("falls back to automatic for unknown values", () => {
    for (const value of ["list", "week", "", "AGENDA", 42, null, undefined]) {
      const normalized = normalizeConfig({ display: { default_layout: value } });
      expect(normalized.display.defaultLayout).toBe("auto");
    }
  });

  it("round-trips through the editor shape", () => {
    const editable = toEditableConfig({ display: { default_layout: "timeline" } });
    expect(editable.display.default_layout).toBe("timeline");
    expect(normalizeConfig(editable).display.defaultLayout).toBe("timeline");
  });
});

describe("display time window", () => {
  it("normalizes valid start and end times and exposes them to the editor", () => {
    const normalized = normalizeConfig({
      display: { start_time: "7:30", end_time: "13:30" },
    });
    expect(normalized.display.timeStart).toBe("07:30");
    expect(normalized.display.timeEnd).toBe("13:30");
    const editable = toEditableConfig(normalized);
    expect(editable.display.start_time).toBe("07:30");
    expect(editable.display.end_time).toBe("13:30");
    expect(toEditableConfig(FULL_CONFIG).display.start_time).toBe("");
    expect(toEditableConfig(FULL_CONFIG).display.end_time).toBe("");
  });

  it("allows a single configured bound", () => {
    const startOnly = normalizeConfig({ display: { start_time: "08:00" } });
    expect(startOnly.display.timeStart).toBe("08:00");
    expect(startOnly.display.timeEnd).toBeUndefined();
    const endOnly = normalizeConfig({ display: { end_time: "15:00" } });
    expect(endOnly.display.timeStart).toBeUndefined();
    expect(endOnly.display.timeEnd).toBe("15:00");
  });

  it("drops both bounds when the end is not after the start or values are invalid", () => {
    for (const display of [
      { start_time: "13:00", end_time: "13:00" },
      { start_time: "14:00", end_time: "08:00" },
      { start_time: "25:00", end_time: "26:00" },
      { start_time: "morning", end_time: "" },
    ]) {
      const normalized = normalizeConfig({ display });
      expect(normalized.display.timeStart).toBeUndefined();
      expect(normalized.display.timeEnd).toBeUndefined();
    }
  });
});
