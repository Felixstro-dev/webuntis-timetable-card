import type {
  AppearanceConfig,
  CacheConfig,
  ChildConfig,
  ChildConfigInput,
  DisplayConfig,
  ExamDetectionConfig,
  ResolvedCardConfig,
  StatusColorConfig,
} from "../data/types";
import {
  DEFAULT_APPEARANCE_CONFIG,
  DEFAULT_CACHE_CONFIG,
  DEFAULT_DISPLAY_CONFIG,
  DEFAULT_EXAM_DETECTION_CONFIG,
  DEFAULT_STATUS_COLORS,
} from "./defaults";
import { DEFAULT_EXAM_KEYWORDS } from "../detection/exam-detector";
import { parseTimeString } from "../data/time";

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function isHexColor(value: string): boolean {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());
}

function normalizeColor(value: unknown, fallback: string): string {
  const color = asString(value, "").trim();
  return isHexColor(color) ? color : fallback;
}

function normalizeChild(input: ChildConfigInput | Record<string, unknown>, index: number): ChildConfig {
  const source = asRecord(input);
  const deviceId = asString(source.device_id ?? source.deviceId).trim();
  const name = asString(source.name).trim() || deviceId || `Kind ${index + 1}`;
  const rawId = asString(source.id).trim();
  const id = rawId || slugify(deviceId || name) || `child_${index + 1}`;

  const child: ChildConfig = {
    id,
    name,
    deviceId,
  };
  const avatar = asString(source.avatar).trim();
  if (avatar) {
    child.avatar = avatar;
  }
  const accent = asString(source.accent).trim();
  if (isHexColor(accent)) {
    child.accent = accent;
  }
  const messagesEntity = asString(source.messages_entity ?? source.messagesEntity).trim();
  if (messagesEntity) {
    child.messagesEntity = messagesEntity;
  }
  return child;
}

function normalizeChildren(raw: unknown): ChildConfig[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const usedIds = new Map<string, number>();
  const result: ChildConfig[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") {
      return;
    }
    const child = normalizeChild(item as Record<string, unknown>, index);
    const count = usedIds.get(child.id) ?? 0;
    usedIds.set(child.id, count + 1);
    if (count > 0) {
      child.id = `${child.id}_${count + 1}`;
    }
    result.push(child);
  });
  return result;
}

function normalizeTimeString(value: unknown): string | undefined {
  const text = asString(value).trim();
  return parseTimeString(text) === undefined ? undefined : text.padStart(5, "0");
}

function normalizeDisplay(raw: unknown): DisplayConfig {
  const source = asRecord(raw);
  let timeStart = normalizeTimeString(source.start_time);
  let timeEnd = normalizeTimeString(source.end_time);
  const startMinutes = parseTimeString(timeStart);
  const endMinutes = parseTimeString(timeEnd);
  if (startMinutes !== undefined && endMinutes !== undefined && endMinutes <= startMinutes) {
    timeStart = undefined;
    timeEnd = undefined;
  }
  return {
    days: 5,
    defaultView: source.default_view === "week" ? "week" : "today",
    defaultLayout:
      source.default_layout === "timeline" || source.default_layout === "agenda"
        ? source.default_layout
        : "auto",
    showTeacher: asBoolean(source.show_teacher, DEFAULT_DISPLAY_CONFIG.showTeacher),
    showRoom: asBoolean(source.show_room, DEFAULT_DISPLAY_CONFIG.showRoom),
    showCurrentTime: asBoolean(
      source.show_current_time,
      DEFAULT_DISPLAY_CONFIG.showCurrentTime,
    ),
    showSchoolEnd: asBoolean(source.show_school_end, DEFAULT_DISPLAY_CONFIG.showSchoolEnd),
    showExamIndicators: asBoolean(
      source.show_exam_indicators,
      DEFAULT_DISPLAY_CONFIG.showExamIndicators,
    ),
    showLessonNumber: asBoolean(
      source.show_lesson_number,
      DEFAULT_DISPLAY_CONFIG.showLessonNumber,
    ),
    showEvents: asBoolean(source.show_events, DEFAULT_DISPLAY_CONFIG.showEvents),
    ...(timeStart ? { timeStart } : {}),
    ...(timeEnd ? { timeEnd } : {}),
  };
}

function normalizeCache(raw: unknown): CacheConfig {
  const source = asRecord(raw);
  return {
    timetableTtl: asNumber(source.timetable_ttl, DEFAULT_CACHE_CONFIG.timetableTtl, 10, 86400),
    messagesTtl: asNumber(source.messages_ttl, DEFAULT_CACHE_CONFIG.messagesTtl, 10, 86400),
    refreshInterval: asNumber(
      source.refresh_interval,
      DEFAULT_CACHE_CONFIG.refreshInterval,
      15,
      3600,
    ),
  };
}

function normalizeAppearance(raw: unknown): AppearanceConfig {
  const source = asRecord(raw);
  return {
    theme: source.theme === "light" ? "light" : "dark",
    highContrast: asBoolean(source.high_contrast, DEFAULT_APPEARANCE_CONFIG.highContrast),
    compact: asBoolean(source.compact, DEFAULT_APPEARANCE_CONFIG.compact),
    accent: normalizeColor(source.accent, DEFAULT_APPEARANCE_CONFIG.accent),
  };
}

function normalizeExamDetection(raw: unknown): ExamDetectionConfig {
  const source = asRecord(raw);
  const rawKeywords = source.keywords;
  let keywords = [...DEFAULT_EXAM_KEYWORDS];
  if (Array.isArray(rawKeywords)) {
    const filtered = rawKeywords
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
    if (filtered.length > 0) {
      keywords = Array.from(new Set(filtered));
    }
  }
  return {
    enabled: asBoolean(source.enabled, DEFAULT_EXAM_DETECTION_CONFIG.enabled),
    keywords,
    threshold: asNumber(source.threshold, DEFAULT_EXAM_DETECTION_CONFIG.threshold, 0.1, 1),
  };
}

function normalizeStatusColors(raw: unknown): StatusColorConfig {
  const source = asRecord(raw);
  return {
    regular: normalizeColor(source.regular, DEFAULT_STATUS_COLORS.regular),
    substitution: normalizeColor(source.substitution, DEFAULT_STATUS_COLORS.substitution),
    cancelled: normalizeColor(source.cancelled, DEFAULT_STATUS_COLORS.cancelled),
    exam: normalizeColor(source.exam, DEFAULT_STATUS_COLORS.exam),
    modified: normalizeColor(source.modified, DEFAULT_STATUS_COLORS.modified),
  };
}

export function normalizeConfig(rawConfig: unknown): ResolvedCardConfig {
  const source = asRecord(rawConfig);
  const children = normalizeChildren(source.children);
  const display = normalizeDisplay(source.display);
  const cache = normalizeCache(source.cache);
  const appearance = normalizeAppearance(source.appearance);
  const examDetection = normalizeExamDetection(source.exam_detection);
  const statusColors = normalizeStatusColors(source.status_colors);
  const title = asString(source.title).trim();
  return {
    type: asString(source.type, "custom:webuntis-timetable-card"),
    title: title || "Familien-Stundenplan",
    children,
    display,
    cache,
    appearance,
    examDetection,
    statusColors,
  };
}

/** Fully populated, YAML-friendly config shape used by the visual editor. */
export interface EditableCardConfig {
  type: string;
  title: string;
  children: Array<{
    name: string;
    device_id: string;
    avatar?: string;
    accent?: string;
    messages_entity?: string;
  }>;
  display: {
    days: number;
    default_view: "today" | "week";
    default_layout: "auto" | "timeline" | "agenda";
    show_teacher: boolean;
    show_room: boolean;
    show_current_time: boolean;
    show_school_end: boolean;
    show_exam_indicators: boolean;
    show_lesson_number: boolean;
    show_events: boolean;
    start_time: string;
    end_time: string;
  };
  cache: {
    timetable_ttl: number;
    messages_ttl: number;
    refresh_interval: number;
  };
  appearance: {
    theme: "dark" | "light";
    high_contrast: boolean;
    compact: boolean;
    accent: string;
  };
  exam_detection: {
    enabled: boolean;
    keywords: string[];
    threshold: number;
  };
  status_colors: {
    regular: string;
    substitution: string;
    cancelled: string;
    exam: string;
    modified: string;
  };
}

function isResolvedConfig(value: unknown): value is ResolvedCardConfig {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Partial<ResolvedCardConfig>;
  return (
    typeof candidate.title === "string" &&
    Array.isArray(candidate.children) &&
    typeof candidate.display?.defaultView === "string" &&
    typeof candidate.cache?.timetableTtl === "number" &&
    typeof candidate.appearance?.theme === "string" &&
    typeof candidate.examDetection?.threshold === "number" &&
    typeof candidate.statusColors?.regular === "string"
  );
}

/** Produces a complete YAML-friendly config object for the visual editor. */
export function toEditableConfig(rawConfig: unknown): EditableCardConfig {
  const normalized = isResolvedConfig(rawConfig) ? rawConfig : normalizeConfig(rawConfig);
  const children: EditableCardConfig["children"] = normalized.children.map((child) => ({
    name: child.name,
    device_id: child.deviceId,
    ...(child.avatar ? { avatar: child.avatar } : {}),
    ...(child.accent ? { accent: child.accent } : {}),
    ...(child.messagesEntity ? { messages_entity: child.messagesEntity } : {}),
  }));

  return {
    type: normalized.type,
    title: normalized.title,
    children,
    display: {
      days: normalized.display.days,
      default_view: normalized.display.defaultView,
      default_layout: normalized.display.defaultLayout ?? "auto",
      show_teacher: normalized.display.showTeacher,
      show_room: normalized.display.showRoom,
      show_current_time: normalized.display.showCurrentTime,
      show_school_end: normalized.display.showSchoolEnd,
      show_exam_indicators: normalized.display.showExamIndicators,
      show_lesson_number: normalized.display.showLessonNumber,
      show_events: normalized.display.showEvents,
      start_time: normalized.display.timeStart ?? "",
      end_time: normalized.display.timeEnd ?? "",
    },
    cache: {
      timetable_ttl: normalized.cache.timetableTtl,
      messages_ttl: normalized.cache.messagesTtl,
      refresh_interval: normalized.cache.refreshInterval,
    },
    appearance: {
      theme: normalized.appearance.theme,
      high_contrast: normalized.appearance.highContrast,
      compact: normalized.appearance.compact,
      accent: normalized.appearance.accent,
    },
    exam_detection: {
      enabled: normalized.examDetection.enabled,
      keywords: [...normalized.examDetection.keywords],
      threshold: normalized.examDetection.threshold,
    },
    status_colors: { ...normalized.statusColors },
  };
}
