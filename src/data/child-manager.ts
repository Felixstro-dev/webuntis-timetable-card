import type {
  ChildConfig,
  ChildDayView,
  ChildRuntimeState,
  IncomingMessage,
  NormalizedTimetable,
  ResolvedCardConfig,
} from "./types";
import type { CacheManager } from "./cache-manager";
import type { WebuntisClient } from "./webuntis-client";
import { errorMessage } from "./webuntis-client";
import { addDays, getWeekDates, todayInTimeZone } from "./time";
import { normalizeCalendarMessages, normalizeRawTimetable } from "./event-normalizer";
import { applyExamEnrichment } from "../detection/exam-detector";

export interface ChildManagerOptions {
  client: WebuntisClient;
  cache: CacheManager;
  onUpdate: (childId: string, state: ChildRuntimeState) => void;
  timeZone: () => string;
  now?: () => number;
  random?: () => number;
}

interface RetrySource {
  attempt: number;
  nextAt: number;
}

/** Independent backoff state per data source, so one failing source never blocks the other. */
interface RetryState {
  timetable?: RetrySource;
  messages?: RetrySource;
}

const RETRY_BASE_MS = 5_000;
const RETRY_MAX_MS = 120_000;
const RETRY_JITTER_MS = 1_000;

/** Exponential backoff with jitter for failed refreshes. */
export function retryDelayMs(attempt: number, random: () => number = Math.random): number {
  const base = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** Math.max(0, attempt - 1));
  const sample = random();
  const jitter = Number.isFinite(sample)
    ? Math.floor(Math.max(0, Math.min(1, sample)) * RETRY_JITTER_MS)
    : 0;
  return base + jitter;
}

export function timetableCacheKey(child: ChildConfig, weekStart: string): string {
  return `tt|${child.id}|${child.deviceId}|${weekStart}`;
}

export function messagesCacheKey(child: ChildConfig, weekStart: string): string {
  return `msg|${child.id}|${child.messagesEntity ?? ""}|${weekStart}`;
}

function sameState(a: ChildRuntimeState | undefined, b: ChildRuntimeState): boolean {
  if (!a) {
    return false;
  }
  return (
    a.timetable === b.timetable &&
    a.timetableUpdatedAt === b.timetableUpdatedAt &&
    a.messagesUpdatedAt === b.messagesUpdatedAt &&
    a.loading === b.loading &&
    a.refreshing === b.refreshing &&
    a.error === b.error &&
    a.messagesError === b.messagesError &&
    a.stale === b.stale &&
    a.dataVersion === b.dataVersion &&
    a.messages === b.messages &&
    a.child === b.child
  );
}

type TaskResult = { ok: true } | { ok: false; error: string };

/**
 * Loads and caches timetable and message data for every configured child.
 * Each child is refreshed independently: a failure for one child never blocks
 * or clears the data of another child. Failed refreshes keep the last cached
 * data and mark it as stale.
 */
export class ChildManager {
  private config?: ResolvedCardConfig;
  private children: ChildConfig[] = [];
  private weekStart?: string;
  private readonly states = new Map<string, ChildRuntimeState>();
  private readonly dataVersions = new Map<string, number>();
  private readonly dataSignatures = new Map<string, string>();
  private readonly activeRefreshes = new Set<string>();
  private readonly retries = new Map<string, RetryState>();
  private readonly timeZone: () => string;
  private readonly now: () => number;
  private readonly random: () => number;

  constructor(private readonly options: ChildManagerOptions) {
    this.timeZone = options.timeZone;
    this.now = options.now ?? (() => Date.now());
    this.random = options.random ?? Math.random;
  }

  getState(childId: string): ChildRuntimeState | undefined {
    return this.states.get(childId);
  }

  getStates(): ChildRuntimeState[] {
    return this.children
      .map((child) => this.states.get(child.id))
      .filter((state): state is ChildRuntimeState => Boolean(state));
  }

  setConfig(config: ResolvedCardConfig): void {
    this.config = config;
    this.children = config.children;
    const ids = new Set(config.children.map((child) => child.id));
    for (const id of [...this.states.keys()]) {
      if (!ids.has(id)) {
        this.states.delete(id);
        this.dataVersions.delete(id);
        this.dataSignatures.delete(id);
      }
    }
    // Update the child reference (name, avatar, accent) in existing states.
    for (const child of config.children) {
      const state = this.states.get(child.id);
      if (state) {
        this.states.set(child.id, { ...state, child });
      }
    }
  }

  loadWeek(weekStart: string): void {
    this.weekStart = weekStart;
    for (const child of this.children) {
      this.syncFromCache(child, weekStart);
      void this.refreshChild(child, weekStart, false);
    }
  }

  /** Refreshes children whose cached data exceeded its TTL. */
  refreshStale(): void {
    if (!this.weekStart) {
      return;
    }
    for (const child of this.children) {
      void this.refreshChild(child, this.weekStart, false);
    }
  }

  /** Manual refresh: bypasses TTL, keeps stale data if the request fails. */
  refreshAll(): void {
    if (!this.weekStart) {
      return;
    }
    for (const child of this.children) {
      void this.refreshChild(child, this.weekStart, true);
    }
  }

  retryChild(childId: string): void {
    if (!this.weekStart) {
      return;
    }
    const child = this.children.find((item) => item.id === childId);
    if (child) {
      void this.refreshChild(child, this.weekStart, true);
    }
  }

  private getTtl(): { timetableTtl: number; messagesTtl: number } {
    const cache = this.config?.cache;
    return {
      timetableTtl: cache?.timetableTtl ?? 300,
      messagesTtl: cache?.messagesTtl ?? 600,
    };
  }

  private ensureState(child: ChildConfig): ChildRuntimeState {
    const existing = this.states.get(child.id);
    if (existing) {
      return existing;
    }
    const initial: ChildRuntimeState = {
      child,
      messages: [],
      unassignedMessages: [],
      loading: true,
      refreshing: false,
      stale: false,
      dataVersion: this.dataVersions.get(child.id) ?? 0,
    };
    this.states.set(child.id, initial);
    return initial;
  }

  private emit(childId: string, state: ChildRuntimeState): void {
    const previous = this.states.get(childId);
    if (sameState(previous, state)) {
      return;
    }
    this.states.set(childId, state);
    this.options.onUpdate(childId, state);
  }

  private updateDataVersion(childId: string, signature: string): void {
    const previous = this.dataSignatures.get(childId);
    if (previous !== signature) {
      this.dataSignatures.set(childId, signature);
      this.dataVersions.set(childId, (this.dataVersions.get(childId) ?? 0) + 1);
    }
  }

  private cacheSignature(ttKey: string, msgKey: string): string {
    const tt = this.options.cache.get<NormalizedTimetable>(ttKey);
    const msg = this.options.cache.get<IncomingMessage[]>(msgKey);
    return `${tt?.signature ?? ""}|${msg?.signature ?? ""}`;
  }

  private syncFromCache(child: ChildConfig, weekStart: string): void {
    const cache = this.options.cache;
    const ttKey = timetableCacheKey(child, weekStart);
    const msgKey = messagesCacheKey(child, weekStart);
    const ttEntry = cache.get<NormalizedTimetable>(ttKey);
    const msgEntry = child.messagesEntity ? cache.get<IncomingMessage[]>(msgKey) : undefined;
    const { timetableTtl } = this.getTtl();
    const previous = this.states.get(child.id);

    this.updateDataVersion(child.id, this.cacheSignature(ttKey, msgKey));

    const next: ChildRuntimeState = {
      child,
      ...(ttEntry ? { timetable: ttEntry.data, timetableUpdatedAt: ttEntry.updatedAt } : {}),
      messages: msgEntry?.data ?? [],
      unassignedMessages: previous?.unassignedMessages ?? [],
      ...(msgEntry ? { messagesUpdatedAt: msgEntry.updatedAt } : {}),
      loading: !ttEntry,
      refreshing: this.activeRefreshes.has(`${child.id}|${weekStart}`),
      stale: ttEntry ? !cache.isFresh(ttEntry, timetableTtl) : false,
      dataVersion: this.dataVersions.get(child.id) ?? 0,
    };

    this.emit(child.id, next);
  }

  private async refreshChild(
    child: ChildConfig,
    weekStart: string,
    force: boolean,
  ): Promise<void> {
    const cache = this.options.cache;
    const { timetableTtl, messagesTtl } = this.getTtl();
    const ttKey = timetableCacheKey(child, weekStart);
    const msgKey = messagesCacheKey(child, weekStart);
    const ttEntry = cache.get<NormalizedTimetable>(ttKey);
    const msgEntry = child.messagesEntity ? cache.get<IncomingMessage[]>(msgKey) : undefined;

    const activeKey = `${child.id}|${weekStart}`;
    const retry = this.retries.get(activeKey);
    const nowMs = this.now();
    const timetableBlocked =
      !force && retry?.timetable !== undefined && nowMs < retry.timetable.nextAt;
    const messagesBlocked =
      !force && retry?.messages !== undefined && nowMs < retry.messages.nextAt;
    const needsTimetable =
      !timetableBlocked &&
      (force || !ttEntry || !cache.isFresh(ttEntry, timetableTtl) || Boolean(retry?.timetable));
    const needsMessages =
      Boolean(child.messagesEntity) &&
      !messagesBlocked &&
      (force || !msgEntry || !cache.isFresh(msgEntry, messagesTtl) || Boolean(retry?.messages));

    if (!needsTimetable && !needsMessages) {
      // While a source waits for its retry window, keep the current error
      // state visible instead of resetting it to a loading state.
      if (timetableBlocked || messagesBlocked) {
        return;
      }
      if (this.weekStart === weekStart) {
        const state = this.states.get(child.id);
        if (state && (state.loading || state.stale || state.refreshing || state.error)) {
          this.syncFromCache(child, weekStart);
        }
      }
      return;
    }

    if (this.activeRefreshes.has(activeKey)) {
      return;
    }
    const effectiveTimetable = needsTimetable;
    const effectiveMessages = needsMessages;
    this.activeRefreshes.add(activeKey);

    const before = this.ensureState(child);
    const startState: ChildRuntimeState = {
      ...before,
      child,
      loading: !before.timetable,
      refreshing: true,
    };
    if (this.weekStart === weekStart) {
      this.emit(child.id, startState);
    }

    let pending = (effectiveTimetable ? 1 : 0) + (effectiveMessages ? 1 : 0);
    let timetableSettled = !effectiveTimetable;
    const errors: { timetable?: string; messages?: string } = {};
    if (before.error) {
      errors.timetable = before.error;
    }
    if (before.messagesError) {
      errors.messages = before.messagesError;
    }

    /**
     * Commits one source as soon as it settles. The timetable is therefore
     * rendered while calendar messages are still loading (and vice versa).
     */
    const commit = (kind: "timetable" | "messages", result: TaskResult): void => {
      pending -= 1;
      if (kind === "timetable") {
        timetableSettled = true;
      }
      if (this.weekStart !== weekStart) {
        return;
      }
      const currentRetry = this.retries.get(activeKey);
      if (result.ok) {
        if (currentRetry) {
          delete currentRetry[kind];
          if (!currentRetry.timetable && !currentRetry.messages) {
            this.retries.delete(activeKey);
          }
        }
        delete errors[kind];
      } else {
        const previousAttempt = force ? 0 : (currentRetry?.[kind]?.attempt ?? 0);
        const attempt = previousAttempt + 1;
        const nextRetry = currentRetry ?? {};
        nextRetry[kind] = {
          attempt,
          nextAt: this.now() + retryDelayMs(attempt, this.random),
        };
        this.retries.set(activeKey, nextRetry);
        errors[kind] = result.error;
      }

      const latestTt = cache.get<NormalizedTimetable>(ttKey) ?? ttEntry;
      const latestMsgEntry = child.messagesEntity
        ? cache.get<IncomingMessage[]>(msgKey) ?? msgEntry
        : undefined;
      this.updateDataVersion(child.id, this.cacheSignature(ttKey, msgKey));

      const latest = this.states.get(child.id) ?? startState;
      const stale = Boolean(
        (errors.timetable && latestTt) || (errors.messages && latestMsgEntry),
      );
      const next: ChildRuntimeState = {
        child,
        ...(latestTt ? { timetable: latestTt.data, timetableUpdatedAt: latestTt.updatedAt } : {}),
        messages: latestMsgEntry?.data ?? [],
        unassignedMessages: latest.unassignedMessages,
        ...(latestMsgEntry ? { messagesUpdatedAt: latestMsgEntry.updatedAt } : {}),
        loading: !latestTt && !timetableSettled,
        refreshing: pending > 0,
        stale,
        dataVersion: this.dataVersions.get(child.id) ?? 0,
      };
      if (errors.timetable) {
        next.error = errors.timetable;
      }
      if (errors.messages) {
        next.messagesError = errors.messages;
      }
      this.emit(child.id, next);
    };

    try {
      const endDate = addDays(weekStart, 4);

      const timetableTask: Promise<void> = effectiveTimetable
        ? cache
            .dedupe(`fetch-tt|${ttKey}`, async () => {
              const raw = await this.options.client.fetchTimetable(
                child.deviceId,
                weekStart,
                endDate,
              );
              const normalized = normalizeRawTimetable(raw, child.id);
              cache.set(ttKey, normalized);
            })
            .then(
              () => commit("timetable", { ok: true }),
              (error: unknown) => commit("timetable", { ok: false, error: errorMessage(error) }),
            )
        : Promise.resolve();

      const messagesTask: Promise<void> =
        effectiveMessages && child.messagesEntity
          ? cache
              .dedupe(`fetch-msg|${msgKey}`, async () => {
                const rawEvents = await this.options.client.fetchMessages(
                  child.messagesEntity as string,
                  weekStart,
                  endDate,
                );
                const messages = normalizeCalendarMessages(rawEvents, child.id, this.timeZone());
                cache.set(msgKey, messages);
              })
              .then(
                () => commit("messages", { ok: true }),
                (error: unknown) => commit("messages", { ok: false, error: errorMessage(error) }),
              )
          : Promise.resolve();

      await Promise.all([timetableTask, messagesTask]);
    } finally {
      this.activeRefreshes.delete(activeKey);
    }
  }
}

/**
 * Builds the pure view model for one child/day. Exam detection is applied here
 * so changing exam keywords in the editor re-evaluates cached data without
 * another API request.
 */
export function buildChildDayView(
  child: ChildConfig,
  state: ChildRuntimeState | undefined,
  date: string,
  config: ResolvedCardConfig,
  timeZone: string,
): ChildDayView {
  const day = state?.timetable?.days[date];
  const dayLessons = day?.lessons ?? [];
  const enrichment = applyExamEnrichment(
    dayLessons,
    state?.messages ?? [],
    config.examDetection,
    timeZone,
  );
  const lessons = enrichment.lessons;
  const timelineLessons = lessons.filter((lesson) => lesson.kind === "lesson");
  const notices = config.display.showEvents
    ? lessons.filter((lesson) => lesson.kind === "event")
    : [];

  const activeLessons = timelineLessons.filter((lesson) => lesson.status !== "cancelled");
  const activeNotices = notices.filter((notice) => notice.status !== "cancelled");
  const schoolEndMinutes = [...activeLessons, ...activeNotices].reduce<number | undefined>(
    (latest, entry) => (latest === undefined ? entry.endMinutes : Math.max(latest, entry.endMinutes)),
    undefined,
  );
  const periodCount = activeLessons.reduce((sum, lesson) => sum + lesson.periodCount, 0);
  const changeCount = timelineLessons.filter((lesson) => lesson.status !== "regular").length;

  const view: ChildDayView = {
    child,
    date,
    lessons: timelineLessons,
    notices,
    unassignedMessages: enrichment.unassignedMessages,
    lessonCount: activeLessons.length,
    periodCount,
    changeCount,
    loading: state?.loading ?? true,
    stale: state?.stale ?? false,
    dataVersion: state?.dataVersion ?? 0,
  };
  if (schoolEndMinutes !== undefined) {
    view.schoolEndMinutes = schoolEndMinutes;
  }
  if (state?.error) {
    view.error = state.error;
  }
  if (state?.timetableUpdatedAt !== undefined) {
    view.updatedAt = state.timetableUpdatedAt;
  }
  if (day?.holiday && timelineLessons.length === 0 && notices.length === 0) {
    view.holiday = day.holiday;
  }
  return view;
}

export function getDefaultWeekEnd(weekStart: string): string[] {
  return getWeekDates(weekStart, 5);
}

export function currentSchoolDate(timeZone: string, now: Date = new Date()): string {
  return todayInTimeZone(timeZone, now);
}

