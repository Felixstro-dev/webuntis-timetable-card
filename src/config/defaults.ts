import type {
  AppearanceConfig,
  CacheConfig,
  DisplayConfig,
  ExamDetectionConfig,
  StatusColorConfig,
} from "../data/types";
import { DEFAULT_EXAM_KEYWORDS } from "../detection/exam-detector";

export const DEFAULT_STATUS_COLORS: StatusColorConfig = {
  regular: "#4a91c4",
  substitution: "#00a985",
  cancelled: "#ff174d",
  exam: "#ffb300",
  modified: "#a78bfa",
};

export const DEFAULT_DISPLAY_CONFIG: DisplayConfig = {
  days: 5,
  defaultView: "today",
  defaultLayout: "auto",
  showTeacher: true,
  showRoom: true,
  showCurrentTime: true,
  showSchoolEnd: true,
  showExamIndicators: true,
  showLessonNumber: false,
  showEvents: true,
};

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  timetableTtl: 300,
  messagesTtl: 600,
  refreshInterval: 60,
};

export const DEFAULT_APPEARANCE_CONFIG: AppearanceConfig = {
  theme: "dark",
  highContrast: true,
  compact: false,
  accent: "#4a91c4",
};

export const DEFAULT_EXAM_DETECTION_CONFIG: ExamDetectionConfig = {
  enabled: true,
  keywords: [...DEFAULT_EXAM_KEYWORDS],
  threshold: 0.55,
};

export const LIGHT_THEME_COLORS = {
  background: "#f4f6f8",
  surface: "#ffffff",
  lesson: "#e8edf2",
  text: "#182026",
  secondary: "#4b5661",
  muted: "#6c7885",
  border: "#cfd7df",
};

export const HIGH_CONTRAST_OVERRIDES = {
  background: "#0b0d11",
  surface: "#151a20",
  lesson: "#26313a",
  text: "#ffffff",
  secondary: "#d0d8e0",
  muted: "#9eabb7",
  border: "#48545f",
};
