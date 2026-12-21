export type LessonStatus =
  | "regular"
  | "substitution"
  | "cancelled"
  | "modified"
  | "unknown";

export interface ChildConfig {
  id: string;
  name: string;
  deviceId: string;
  avatar?: string;
  accent?: string;
  messagesEntity?: string;
}

export interface ChildConfigInput {
  id?: string;
  name?: string;
  device_id?: string;
  deviceId?: string;
  avatar?: string;
  accent?: string;
  messages_entity?: string;
  messagesEntity?: string;
}

export type DefaultLayout = "auto" | "timeline" | "agenda";

export interface DisplayConfig {
  days: number;
  defaultView: "today" | "week";
  /** Default presentation: automatic (list on phones, timeline otherwise), timeline or list. */
  defaultLayout: DefaultLayout;
  showTeacher: boolean;
  showRoom: boolean;
  showCurrentTime: boolean;
  showSchoolEnd: boolean;
  showExamIndicators: boolean;
  showLessonNumber: boolean;
  showEvents: boolean;
  /** Optional fixed minimum time window ("HH:MM"). */
  timeStart?: string;
  /** Optional fixed maximum time window ("HH:MM"). */
  timeEnd?: string;
}

export interface CacheConfig {
  timetableTtl: number;
  messagesTtl: number;
  refreshInterval: number;
}

export interface AppearanceConfig {
  theme: "dark" | "light";
  highContrast: boolean;
  compact: boolean;
  accent: string;
}

export interface StatusColorConfig {
  regular: string;
  substitution: string;
  cancelled: string;
  exam: string;
  modified: string;
}

export interface ExamDetectionConfig {
  enabled: boolean;
  keywords: string[];
  threshold: number;
}

export interface WebuntisTimetableCardConfig {
  type?: string;
  title?: string;
  children: ChildConfigInput[];
  display?: Partial<{
    days: number;
    default_view: "today" | "week";
    default_layout: DefaultLayout;
    show_teacher: boolean;
    show_room: boolean;
    show_current_time: boolean;
    show_school_end: boolean;
    show_exam_indicators: boolean;
    show_lesson_number: boolean;
    show_events: boolean;
    start_time: string;
    end_time: string;
  }>;
  cache?: Partial<{
    timetable_ttl: number;
    messages_ttl: number;
    refresh_interval: number;
  }>;
  appearance?: Partial<{
    theme: "dark" | "light";
    high_contrast: boolean;
    compact: boolean;
    accent: string;
  }>;
  exam_detection?: Partial<{
    enabled: boolean;
    keywords: string[];
    threshold: number;
  }>;
  status_colors?: Partial<StatusColorConfig>;
}

export interface ResolvedCardConfig {
  type: string;
  title: string;
  children: ChildConfig[];
  display: DisplayConfig;
  cache: CacheConfig;
  appearance: AppearanceConfig;
  examDetection: ExamDetectionConfig;
  statusColors: StatusColorConfig;
}

/* ---------- Raw WebUntis REST timetable (service: webuntis.get_rest_timetable, raw: true) ---------- */

export interface RawResource {
  type?: string;
  status?: string;
  shortName?: string;
  longName?: string;
  displayName?: string;
  displayNameLabel?: string | null;
}

export interface RawPosition {
  current?: RawResource | null;
  removed?: RawResource | null;
}

export interface RawText {
  type?: string;
  text?: string;
}

export interface RawGridEntry {
  ids?: number[];
  duration?: {
    start?: string;
    end?: string;
  };
  type?: string;
  status?: string;
  statusDetail?: string | null;
  name?: string | null;
  layoutStartPosition?: number;
  layoutWidth?: number;
  layoutGroup?: number;
  color?: string | null;
  notesAll?: string | null;
  icons?: string[];
  position1?: RawPosition[] | null;
  position2?: RawPosition[] | null;
  position3?: RawPosition[] | null;
  position4?: RawPosition[] | null;
  position5?: RawPosition[] | null;
  position6?: RawPosition[] | null;
  position7?: RawPosition[] | null;
  texts?: RawText[] | null;
  lessonText?: string | null;
  lessonInfo?: string | null;
  substitutionText?: string | null;
  userName?: string | null;
  moved?: unknown;
  durationTotal?: unknown;
  link?: unknown;
}

export interface RawBackEntry {
  type?: string;
  statusDetail?: string | null;
  shortName?: string | null;
  longName?: string | null;
  start?: string;
  end?: string;
}

export interface RawDay {
  date?: string;
  resourceType?: string;
  gridEntries?: RawGridEntry[] | null;
  backEntries?: RawBackEntry[] | null;
  dayEntries?: unknown[] | null;
}

export interface RawRestTimetable {
  format?: number;
  days?: RawDay[] | null;
  errors?: unknown[] | null;
}

export interface RawCalendarEvent {
  start?: string;
  end?: string;
  summary?: string;
  description?: string;
  location?: string;
}

/* ---------- Normalized model ---------- */

export interface IncomingMessage {
  id: string;
  childId: string;
  summary: string;
  description?: string;
  location?: string;
  date?: string;
  startMinutes?: number;
  endMinutes?: number;
  startIso?: string;
  endIso?: string;
}

export interface ExamInfo {
  confirmed: boolean;
  type: string;
  confidence: number;
  source: "webuntis" | "keyword" | "calendar";
  evidence: string[];
}

export interface ChangedFields {
  subject: boolean;
  teacher: boolean;
  room: boolean;
  time: boolean;
  additional: boolean;
}

export interface Lesson {
  id: string;
  childId: string;
  date: string;
  start: string;
  end: string;
  startMinutes: number;
  endMinutes: number;
  subject: string;
  subjectShort?: string;
  room?: string;
  teacher?: string;
  status: LessonStatus;
  originalSubject?: string;
  originalTeacher?: string;
  originalRoom?: string;
  changed: ChangedFields;
  kind: "lesson" | "event";
  notes: string[];
  infoText?: string;
  periodCount: number;
  subjectColor?: string;
  rawType?: string;
  rawStatus?: string;
  exam?: ExamInfo;
}

export interface NormalizedDay {
  date: string;
  lessons: Lesson[];
  holiday?: string;
}

export interface NormalizedTimetable {
  childId: string;
  days: Record<string, NormalizedDay>;
}

export interface CachedValue<T> {
  data: T;
  updatedAt: number;
  signature: string;
}

export interface ChildRuntimeState {
  child: ChildConfig;
  timetable?: NormalizedTimetable;
  messages: IncomingMessage[];
  unassignedMessages: IncomingMessage[];
  timetableUpdatedAt?: number;
  messagesUpdatedAt?: number;
  loading: boolean;
  refreshing: boolean;
  error?: string;
  messagesError?: string;
  stale: boolean;
  dataVersion: number;
}

export interface ChildDayView {
  child: ChildConfig;
  date: string;
  lessons: Lesson[];
  notices: Lesson[];
  unassignedMessages: IncomingMessage[];
  lessonCount: number;
  periodCount: number;
  changeCount: number;
  schoolEndMinutes?: number;
  loading: boolean;
  error?: string;
  stale: boolean;
  dataVersion: number;
  updatedAt?: number;
  holiday?: string;
}
