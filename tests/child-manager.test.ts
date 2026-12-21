import { describe, expect, it, vi } from "vitest";
import { CacheManager } from "../src/data/cache-manager";
import {
  buildChildDayView,
  ChildManager,
  currentSchoolDate,
  getDefaultWeekEnd,
  messagesCacheKey,
  retryDelayMs,
  timetableCacheKey,
} from "../src/data/child-manager";
import { normalizeConfig } from "../src/config/schema";
import { normalizeCalendarMessages } from "../src/data/event-normalizer";
import type {
  ChildRuntimeState,
  NormalizedTimetable,
  RawCalendarEvent,
  RawRestTimetable,
} from "../src/data/types";
import type { WebuntisClient } from "../src/data/webuntis-client";
import {
  DEVICE_IDS,
  MIA_RAW,
  JONAS_RAW,
  LEA_RAW,
  SAMPLE_CALENDAR_EVENTS,
  cloneRaw,
} from "./fixtures";

const WEEK = "2026-12-21";

function config(overrides: Record<string, unknown> = {}) {
  return normalizeConfig({
    type: "custom:webuntis-timetable-card",
    children: [
      {
        name: "Mia",
        device_id: DEVICE_IDS.mia,
        messages_entity: "calendar.mia_untis_prufungen",
      },
      {
        name: "Lea",
        device_id: DEVICE_IDS.lea,
        messages_entity: "calendar.lea_untis_prufungen",
      },
      {
        name: "Jonas",
        device_id: DEVICE_IDS.jonas,
        messages_entity: "calendar.jonas_untis_prufungen",
      },
    ],
    ...overrides,
  });
}

interface ClientHarness {
  client: WebuntisClient;
  timetableCalls: Array<{ deviceId: string; start: string; end: string }>;
  messageCalls: Array<{ entityId: string; start: string; end: string }>;
  setTimetableImpl(fn: (deviceId: string, start: string, end: string) => Promise<RawRestTimetable>): void;
  setMessagesImpl(fn: (entityId: string, start: string, end: string) => Promise<RawCalendarEvent[]>): void;
}

function createClient() {
  const timetables: Record<string, RawRestTimetable> = {
    [DEVICE_IDS.mia]: MIA_RAW,
    [DEVICE_IDS.lea]: LEA_RAW,
    [DEVICE_IDS.jonas]: JONAS_RAW,
  };
  const messages: Record<string, RawCalendarEvent[]> = {
    "calendar.mia_untis_prufungen": [],
    "calendar.lea_untis_prufungen": SAMPLE_CALENDAR_EVENTS,
    "calendar.jonas_untis_prufungen": [],
  };
  let timetableImpl: (deviceId: string, start: string, end: string) => Promise<RawRestTimetable> =
    async (deviceId: string) => cloneRaw(timetables[deviceId] ?? { format: 1, days: [] });
  let messagesImpl: (entityId: string, start: string, end: string) => Promise<RawCalendarEvent[]> =
    async (entityId: string) => cloneRaw(messages[entityId] ?? []);

  const timetableCalls: ClientHarness["timetableCalls"] = [];
  const messageCalls: ClientHarness["messageCalls"] = [];

  const client = {
    fetchTimetable: vi.fn(async (deviceId: string, start: string, end: string) => {
      timetableCalls.push({ deviceId, start, end });
      return timetableImpl(deviceId, start, end);
    }),
    fetchMessages: vi.fn(async (entityId: string, start: string, end: string) => {
      messageCalls.push({ entityId, start, end });
      return messagesImpl(entityId, start, end);
    }),
  } as unknown as WebuntisClient;

  const harness: ClientHarness = {
    client,
    timetableCalls,
    messageCalls,
    setTimetableImpl(fn) {
      timetableImpl = fn;
    },
    setMessagesImpl(fn) {
      messagesImpl = fn;
    },
  };
  return harness;
}

async function flush(ticks = 8): Promise<void> {
  for (let i = 0; i < ticks; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function setup(options: { configOverrides?: Record<string, unknown>; now?: number } = {}) {
  let now = options.now ?? 1_000_000;
  const storage = new Map<string, string>();
  const cache = new CacheManager(
    {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => void storage.set(key, value),
    },
    "child-manager-test",
    () => now,
  );
  const harness = createClient();
  const updates: Array<{ childId: string; state: ChildRuntimeState }> = [];
  const cardConfig = config(options.configOverrides);
  const manager = new ChildManager({
    client: harness.client,
    cache,
    onUpdate: (childId, state) => updates.push({ childId, state }),
    timeZone: () => "Europe/Berlin",
    now: () => now,
    random: () => 0,
  });
  manager.setConfig(cardConfig);
  return {
    manager,
    cache,
    harness,
    updates,
    config: cardConfig,
    advance(ms: number) {
      now += ms;
    },
    now: () => now,
  };
}

const IDS = DEVICE_IDS;

describe("ChildManager — initial load", () => {
  it("loads the whole school week (Mon–Fri) for every child in parallel", async () => {
    const ctx = setup();
    ctx.manager.loadWeek(WEEK);
    // Immediately after loadWeek, cache misses produce loading states.
    expect(ctx.updates.filter((u) => u.state.loading && u.state.refreshing)).toHaveLength(3);
    await flush();

    expect(ctx.harness.timetableCalls).toHaveLength(3);
    for (const call of ctx.harness.timetableCalls) {
      expect(call.start).toBe("2026-12-21");
      expect(call.end).toBe("2026-12-25");
    }
    expect(ctx.harness.messageCalls).toHaveLength(3);
    for (const call of ctx.harness.messageCalls) {
      expect(call.start).toBe("2026-12-21");
      expect(call.end).toBe("2026-12-25");
    }

    for (const [name, id] of Object.entries(IDS)) {
      const state = ctx.manager.getState(id);
      expect(state, name).toBeDefined();
      expect(state?.loading).toBe(false);
      expect(state?.refreshing).toBe(false);
      expect(state?.stale).toBe(false);
      expect(state?.error).toBeUndefined();
      expect(state?.messagesError).toBeUndefined();
      expect(state?.timetable?.childId).toBe(id);
      expect(state?.timetableUpdatedAt).toBe(ctx.now());
      expect(state?.messagesUpdatedAt).toBe(ctx.now());
      expect(Object.keys(state?.timetable?.days ?? {})).toHaveLength(5);
    }
    expect(ctx.manager.getState(DEVICE_IDS.lea)?.messages).toHaveLength(2);
    expect(ctx.manager.getState(DEVICE_IDS.lea)?.messages[0]).toMatchObject({
      date: "2026-12-21",
      startMinutes: 465,
      endMinutes: 555,
    });
  });

  it("does not call the client when the cache is fresh", async () => {
    const ctx = setup();
    ctx.manager.loadWeek(WEEK);
    await flush();
    const ttCalls = ctx.harness.timetableCalls.length;
    const msgCalls = ctx.harness.messageCalls.length;
    ctx.advance(60_000);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(ttCalls);
    expect(ctx.harness.messageCalls).toHaveLength(msgCalls);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.refreshing).toBe(false);
  });

  it("makes no API calls when no child is configured", async () => {
    const ctx = setup({ configOverrides: { children: [] } });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(0);
    expect(ctx.harness.messageCalls).toHaveLength(0);
  });

  it("skips message calls for children without a messages entity", async () => {
    const ctx = setup({
      configOverrides: {
        children: [{ name: "Mia", device_id: DEVICE_IDS.mia }],
      },
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(1);
    expect(ctx.harness.messageCalls).toHaveLength(0);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.messages).toEqual([]);
  });
});

describe("ChildManager — separate TTLs", () => {
  it("refreshes only the timetable after timetable_ttl, and messages after messages_ttl", async () => {
    const ctx = setup({
      configOverrides: {
        children: [{ name: "Mia", device_id: DEVICE_IDS.mia, messages_entity: "calendar.mia" }],
        cache: { timetable_ttl: 300, messages_ttl: 600 },
      },
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(1);
    expect(ctx.harness.messageCalls).toHaveLength(1);

    // 301 s: timetable stale, messages still fresh.
    ctx.advance(301_000);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);
    expect(ctx.harness.messageCalls).toHaveLength(1);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.messagesUpdatedAt).toBe(1_000_000);

    // Another 301 s: messages are now older than 600 s and the timetable
    // (updated at +301 s) is stale again as well.
    ctx.advance(301_000);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(3);
    expect(ctx.harness.messageCalls).toHaveLength(2);
  });

  it("bypasses TTL on manual refreshAll", async () => {
    const ctx = setup({
      configOverrides: {
        children: [{ name: "Mia", device_id: DEVICE_IDS.mia, messages_entity: "calendar.mia" }],
      },
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    ctx.manager.refreshAll();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);
    expect(ctx.harness.messageCalls).toHaveLength(2);
  });

  it("emits the timetable before slow calendar messages arrive", async () => {
    const ctx = setup({
      configOverrides: {
        children: [
          {
            name: "Mia",
            device_id: DEVICE_IDS.mia,
            messages_entity: "calendar.mia_untis_prufungen",
          },
        ],
      },
    });
    const gate = deferred<RawCalendarEvent[]>();
    ctx.harness.setMessagesImpl(() => gate.promise);
    ctx.manager.loadWeek(WEEK);
    await flush();

    // The timetable is already usable while the calendar request is pending.
    const midway = ctx.manager.getState(DEVICE_IDS.mia);
    expect(midway?.timetable?.days["2026-12-21"].lessons.length).toBeGreaterThan(0);
    expect(midway?.loading).toBe(false);
    expect(midway?.refreshing).toBe(true);
    expect(midway?.messagesUpdatedAt).toBeUndefined();

    gate.resolve([]);
    await flush();
    const settled = ctx.manager.getState(DEVICE_IDS.mia);
    expect(settled?.refreshing).toBe(false);
    expect(settled?.messagesUpdatedAt).toBe(1_000_000);
  });
});

describe("ChildManager — failures and stale data", () => {
  it("isolates a failing child without affecting the others", async () => {
    const ctx = setup();
    ctx.harness.setTimetableImpl(async (deviceId) => {
      if (deviceId === DEVICE_IDS.lea) {
        throw new Error("WebUntis nicht erreichbar");
      }
      return cloneRaw(deviceId === DEVICE_IDS.mia ? MIA_RAW : JONAS_RAW);
    });
    ctx.manager.loadWeek(WEEK);
    await flush();

    const lea = ctx.manager.getState(DEVICE_IDS.lea);
    expect(lea?.error).toBe("WebUntis nicht erreichbar");
    expect(lea?.timetable).toBeUndefined();
    expect(lea?.loading).toBe(false);
    expect(lea?.refreshing).toBe(false);
    expect(lea?.stale).toBe(false);
    // Message data may still have loaded independently.
    expect(lea?.messagesError).toBeUndefined();

    for (const id of [DEVICE_IDS.mia, DEVICE_IDS.jonas]) {
      const state = ctx.manager.getState(id);
      expect(state?.error).toBeUndefined();
      expect(state?.timetable).toBeDefined();
      expect(state?.loading).toBe(false);
    }
    expect(ctx.manager.getState(DEVICE_IDS.jonas)?.timetable?.days["2026-12-22"].lessons.length).toBeGreaterThan(0);
  });

  it("keeps the last successful data and marks it stale when a refresh fails", async () => {
    const ctx = setup({
      configOverrides: {
        children: [{ name: "Mia", device_id: DEVICE_IDS.mia, messages_entity: "calendar.mia" }],
      },
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    const firstUpdatedAt = ctx.manager.getState(DEVICE_IDS.mia)?.timetableUpdatedAt;
    const firstTimetable = ctx.manager.getState(DEVICE_IDS.mia)?.timetable;
    expect(firstUpdatedAt).toBe(1_000_000);

    ctx.advance(400_000);
    ctx.harness.setTimetableImpl(async () => {
      throw new Error("Timeout");
    });
    ctx.harness.setMessagesImpl(async () => {
      throw new Error("Calendar kaputt");
    });
    // Force both timetable and messages to refresh even though the message
    // TTL has not expired yet.
    ctx.manager.refreshAll();
    await flush();

    const state = ctx.manager.getState(DEVICE_IDS.mia);
    expect(state?.timetable).toBe(firstTimetable);
    expect(state?.timetableUpdatedAt).toBe(firstUpdatedAt);
    expect(state?.stale).toBe(true);
    expect(state?.error).toBe("Timeout");
    expect(state?.messagesError).toBe("Calendar kaputt");
    // The previous messages are kept, too.
    expect(state?.messages).toEqual([]);
    expect(state?.messagesUpdatedAt).toBe(1_000_000);
    expect(state?.loading).toBe(false);
    expect(state?.refreshing).toBe(false);
  });

  it("recovers on retry and clears the error and stale flag", async () => {
    const ctx = setup({
      configOverrides: {
        children: [{ name: "Lea", device_id: DEVICE_IDS.lea }],
      },
    });
    ctx.harness.setTimetableImpl(async () => {
      throw new Error("offline");
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.manager.getState(DEVICE_IDS.lea)?.error).toBe("offline");

    ctx.harness.setTimetableImpl(async () => cloneRaw(LEA_RAW));
    ctx.manager.retryChild(DEVICE_IDS.lea);
    await flush();
    const state = ctx.manager.getState(DEVICE_IDS.lea);
    expect(state?.error).toBeUndefined();
    expect(state?.stale).toBe(false);
    expect(state?.timetable?.days["2026-12-21"].lessons).toHaveLength(4);
  });

  it("ignores retries for unknown child ids", async () => {
    const ctx = setup();
    ctx.manager.loadWeek(WEEK);
    await flush();
    ctx.manager.retryChild("does-not-exist");
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(3);
  });

  it("restores cached data when the API later fails, marking it stale after TTL", async () => {
    const first = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    first.manager.loadWeek(WEEK);
    await flush();

    // New card session sharing localStorage while WebUntis is down.
    const second = setup({
      now: 1_000_000 + 400_000,
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    // Copy persisted cache content.
    const cacheKey = timetableCacheKey(second.config.children[0], WEEK);
    const entry = first.cache.get(cacheKey);
    expect(entry).toBeDefined();
    second.cache.set(cacheKey, entry!.data, entry!.updatedAt);
    second.harness.setTimetableImpl(async () => {
      throw new Error("offline");
    });
    second.manager.loadWeek(WEEK);
    await flush();
    const state = second.manager.getState(DEVICE_IDS.mia);
    expect(state?.timetable?.days["2026-12-21"].lessons.length).toBeGreaterThan(0);
    expect(state?.stale).toBe(true);
    expect(state?.error).toBe("offline");
    expect(state?.timetableUpdatedAt).toBe(1_000_000);
  });
});

describe("ChildManager — concurrency and deduplication", () => {
  it("deduplicates parallel requests from two managers sharing a cache", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    const gate = deferred<RawRestTimetable>();
    ctx.harness.setTimetableImpl(() => gate.promise);

    const onUpdate2: ChildRuntimeState[] = [];
    const manager2 = new ChildManager({
      client: ctx.harness.client,
      cache: ctx.cache,
      onUpdate: (_id, state) => onUpdate2.push(state),
      timeZone: () => "Europe/Berlin",
    });
    manager2.setConfig(ctx.config);

    ctx.manager.loadWeek(WEEK);
    manager2.loadWeek(WEEK);
    await flush(2);
    expect(ctx.harness.timetableCalls).toHaveLength(1);

    gate.resolve(cloneRaw(MIA_RAW));
    await flush();
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.timetable).toBeDefined();
    expect(manager2.getState(DEVICE_IDS.mia)?.timetable).toBeDefined();
    expect(ctx.harness.timetableCalls).toHaveLength(1);
  });

  it("ignores duplicate refresh triggers while a request is in flight", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    const gate = deferred<RawRestTimetable>();
    ctx.harness.setTimetableImpl(() => gate.promise);
    ctx.manager.loadWeek(WEEK);
    await flush(2);
    ctx.manager.refreshAll();
    ctx.manager.refreshStale();
    ctx.manager.retryChild(DEVICE_IDS.mia);
    await flush(2);
    expect(ctx.harness.timetableCalls).toHaveLength(1);
    gate.resolve(cloneRaw(MIA_RAW));
    await flush();
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.loading).toBe(false);
  });

  it("does not let a slow response from an old week overwrite the newly selected week", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    const slow = deferred<RawRestTimetable>();
    const nextWeek = "2026-12-28";
    const nextRaw: RawRestTimetable = {
      format: 1,
      days: [
        {
          date: "2026-12-28",
          gridEntries: [
            {
              ids: [99],
              duration: { start: "2026-12-28T08:00:00.000+01:00", end: "2026-12-28T08:45:00.000+01:00" },
              type: "NORMAL_TEACHING_PERIOD",
              status: "REGULAR",
              position1: [{ current: { type: "SUBJECT", longName: "Neue Woche" } }],
            },
          ],
        },
      ],
    };
    ctx.harness.setTimetableImpl((_deviceId, start) =>
      start === WEEK ? slow.promise : Promise.resolve(cloneRaw(nextRaw)),
    );

    ctx.manager.loadWeek(WEEK);
    await flush(2);
    ctx.manager.loadWeek(nextWeek);
    await flush();
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.timetable?.days["2026-12-28"]?.lessons[0]?.subject).toBe(
      "Neue Woche",
    );

    // The old request finishes later with different data.
    slow.resolve(cloneRaw(MIA_RAW));
    await flush();
    const state = ctx.manager.getState(DEVICE_IDS.mia);
    expect(state?.timetable?.days["2026-12-28"]?.lessons[0]?.subject).toBe("Neue Woche");
    expect(state?.timetable?.days["2026-12-21"]).toBeUndefined();
    expect(state?.loading).toBe(false);
    // Old week data was still written to the cache for later.
    const oldKey = timetableCacheKey(ctx.config.children[0], WEEK);
    expect(ctx.cache.get<NormalizedTimetable>(oldKey)?.data.days["2026-12-21"]).toBeDefined();
  });

  it("does not emit state updates when nothing changed", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    const count = ctx.updates.length;
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.updates.length).toBe(count);
  });

  it("handles rapid week switching back to the original week", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    ctx.manager.loadWeek(WEEK);
    ctx.manager.loadWeek("2026-12-28");
    ctx.manager.loadWeek(WEEK);
    await flush(12);
    const state = ctx.manager.getState(DEVICE_IDS.mia);
    expect(state?.loading).toBe(false);
    expect(state?.timetable?.days["2026-12-21"]).toBeDefined();
    expect(state?.timetable?.days["2026-12-28"]).toBeUndefined();
  });
});

describe("ChildManager — configuration updates", () => {
  it("drops removed children and updates child metadata on existing states", async () => {
    const ctx = setup();
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.manager.getStates()).toHaveLength(3);

    const next = config({
      children: [
        { name: "Mia Neu", device_id: DEVICE_IDS.mia, avatar: "M" },
        { name: "Jonas", device_id: DEVICE_IDS.jonas },
      ],
    });
    ctx.manager.setConfig(next);
    expect(ctx.manager.getState(DEVICE_IDS.lea)).toBeUndefined();
    expect(ctx.manager.getStates().map((state) => state.child.name)).toEqual(["Mia Neu", "Jonas"]);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.child.avatar).toBe("M");
  });

  it("uses cache keys that include the child and week", () => {
    const cfg = config();
    expect(timetableCacheKey(cfg.children[0], WEEK)).toBe(`tt|${DEVICE_IDS.mia}|${DEVICE_IDS.mia}|${WEEK}`);
    expect(messagesCacheKey(cfg.children[0], WEEK)).toBe(
      `msg|${DEVICE_IDS.mia}|calendar.mia_untis_prufungen|${WEEK}`,
    );
  });
});

describe("ChildManager — retry backoff", () => {
  it("computes exponential backoff with bounded jitter", () => {
    expect(retryDelayMs(1, () => 0)).toBe(5_000);
    expect(retryDelayMs(1, () => 0.5)).toBe(5_500);
    expect(retryDelayMs(1, () => 1)).toBe(6_000);
    expect(retryDelayMs(2, () => 0)).toBe(10_000);
    expect(retryDelayMs(3, () => 0)).toBe(20_000);
    expect(retryDelayMs(5, () => 0)).toBe(80_000);
    expect(retryDelayMs(6, () => 0)).toBe(120_000);
    expect(retryDelayMs(20, () => 0)).toBe(120_000);
    expect(retryDelayMs(0, () => 0)).toBe(5_000);
    expect(retryDelayMs(2, () => 2)).toBe(11_000);
    expect(retryDelayMs(2, () => -1)).toBe(10_000);
    expect(retryDelayMs(2, () => Number.NaN)).toBe(10_000);
  });

  it("waits before retrying a failed load and backs off after repeated failures", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    let fail = true;
    ctx.harness.setTimetableImpl(async () => {
      if (fail) {
        throw new Error("offline");
      }
      return cloneRaw(MIA_RAW);
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(1);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.error).toBe("offline");

    // First failure: retry after 5 s. Polling earlier must not hit the API.
    ctx.advance(4_999);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(1);

    // Retry happens after 5 s, fails again and backs off to 10 s.
    ctx.advance(1);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);

    ctx.advance(9_999);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);

    // The retry due after 10 s succeeds and clears the retry state.
    fail = false;
    ctx.advance(1);
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(3);
    const state = ctx.manager.getState(DEVICE_IDS.mia);
    expect(state?.error).toBeUndefined();
    expect(state?.stale).toBe(false);
    expect(state?.timetable?.days["2026-12-21"].lessons.length).toBeGreaterThan(0);
  });

  it("lets a manual refresh or retry bypass the backoff window", async () => {
    const ctx = setup({
      configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] },
    });
    let fail = true;
    ctx.harness.setTimetableImpl(async () => {
      if (fail) {
        throw new Error("offline");
      }
      return cloneRaw(MIA_RAW);
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(1);
    fail = false;
    ctx.advance(100);
    ctx.manager.retryChild(DEVICE_IDS.mia);
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.error).toBeUndefined();
  });

  it("keeps retrying only the failed source and leaves fresh sources alone", async () => {
    const ctx = setup({
      configOverrides: {
        children: [
          {
            name: "Mia",
            device_id: DEVICE_IDS.mia,
            messages_entity: "calendar.mia_untis_prufungen",
          },
        ],
      },
    });
    let ttFail = true;
    ctx.harness.setTimetableImpl(async () => {
      if (ttFail) {
        throw new Error("timetable down");
      }
      return cloneRaw(MIA_RAW);
    });
    ctx.manager.loadWeek(WEEK);
    await flush();
    expect(ctx.manager.getState(DEVICE_IDS.mia)?.error).toBe("timetable down");
    expect(ctx.harness.messageCalls).toHaveLength(1);

    // Messages cache is still fresh (600 s), timetable failed. After the
    // retry window only the timetable is requested again.
    ctx.advance(5_000);
    ttFail = false;
    ctx.manager.refreshStale();
    await flush();
    expect(ctx.harness.timetableCalls).toHaveLength(2);
    expect(ctx.harness.messageCalls).toHaveLength(1);
    const state = ctx.manager.getState(DEVICE_IDS.mia);
    expect(state?.error).toBeUndefined();
    expect(state?.messagesError).toBeUndefined();
    expect(state?.messages).toEqual([]);
    expect(state?.messagesUpdatedAt).toBe(1_000_000);
  });
});

describe("buildChildDayView — counts, school end, exams and holidays", () => {
  async function loaded() {
    const ctx = setup();
    ctx.manager.loadWeek(WEEK);
    await flush();
    return ctx;
  }

  it("computes school end, lesson count, periods and changes for Lea", async () => {
    const ctx = await loaded();
    const child = ctx.config.children[1];
    const state = ctx.manager.getState(child.id);
    const view = buildChildDayView(child, state, "2026-12-21", ctx.config, "Europe/Berlin");
    expect(view.lessons).toHaveLength(4);
    expect(view.notices).toEqual([]);
    // Cancelled Sport (ends 12:50) does not extend the school day; AES ends 15:50.
    expect(view.schoolEndMinutes).toBe(15 * 60 + 50);
    expect(view.lessonCount).toBe(3);
    expect(view.periodCount).toBe(7);
    expect(view.changeCount).toBe(2);
    expect(view.holiday).toBeUndefined();
    expect(view.stale).toBe(false);
    expect(view.updatedAt).toBe(ctx.now());
    expect(view.loading).toBe(false);

    const math = view.lessons.find((lesson) => lesson.subject === "Mathematik");
    expect(math?.exam).toMatchObject({ confirmed: true, source: "webuntis", type: "KA" });
    const sport = view.lessons.find((lesson) => lesson.subject === "Sport weiblich");
    expect(sport?.status).toBe("cancelled");
  });

  it("keeps events separate from lessons and applies the 12h rule for Jonas", async () => {
    const ctx = await loaded();
    const child = ctx.config.children[2];
    const state = ctx.manager.getState(child.id);
    const view = buildChildDayView(child, state, "2026-12-22", ctx.config, "Europe/Berlin");
    expect(view.lessons.map((lesson) => lesson.subject)).toEqual([
      "Textverarbeitung",
      "Textverarbeitung",
      "Sport",
      "Religionslehre",
    ]);
    expect(view.notices).toHaveLength(1);
    expect(view.notices[0].subject).toBe("Klassenlehrerstunde");
    // Long "Schöne Weihnachten" broadcast is not shown as a timeline block.
    expect(view.lessons.concat(view.notices).some((item) => item.subject.includes("Weihnachten"))).toBe(
      false,
    );
    expect(view.lessonCount).toBe(2);
    expect(view.periodCount).toBe(2);
    expect(view.changeCount).toBe(2);
    // Exam ends 08:40, regular lesson 09:25, notice 11:10; cancelled ones ignored.
    expect(view.schoolEndMinutes).toBe(11 * 60 + 10);
    expect(view.lessons[0].exam).toMatchObject({ confirmed: true, source: "webuntis" });
    expect(view.lessons[0].rawType).toBe("EXAM");
  });

  it("includes displayed event notices in the school end but not in lesson counts", async () => {
    const ctx = await loaded();
    const child = ctx.config.children[0];
    const state = ctx.manager.getState(child.id);
    const view = buildChildDayView(child, state, "2026-12-21", ctx.config, "Europe/Berlin");
    expect(view.lessonCount).toBe(1);
    expect(view.periodCount).toBe(1);
    expect(view.changeCount).toBe(3);
    expect(view.notices).toHaveLength(1);
    expect(view.schoolEndMinutes).toBe(12 * 60 + 55);

    const hidden = {
      ...ctx.config,
      display: { ...ctx.config.display, showEvents: false },
    };
    const viewWithoutEvents = buildChildDayView(child, state, "2026-12-21", hidden, "Europe/Berlin");
    expect(viewWithoutEvents.notices).toEqual([]);
    expect(viewWithoutEvents.schoolEndMinutes).toBe(9 * 60 + 20);
    expect(viewWithoutEvents.lessonCount).toBe(1);
  });

  it("shows holiday labels and no school end on days without active lessons", async () => {
    const ctx = await loaded();
    for (const index of [0, 1, 2]) {
      const child = ctx.config.children[index];
      const state = ctx.manager.getState(child.id);
      const view = buildChildDayView(child, state, "2026-12-24", ctx.config, "Europe/Berlin");
      expect(view.lessons).toEqual([]);
      expect(view.lessonCount).toBe(0);
      expect(view.periodCount).toBe(0);
      expect(view.schoolEndMinutes).toBeUndefined();
      expect(view.holiday).toBeDefined();
      expect(view.holiday).not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
    }
  });

  it("returns an empty view without state and reports loading/error from state", () => {
    const cfg = config();
    const empty = buildChildDayView(cfg.children[0], undefined, "2026-12-21", cfg, "Europe/Berlin");
    expect(empty.lessons).toEqual([]);
    expect(empty.loading).toBe(true);
    expect(empty.schoolEndMinutes).toBeUndefined();
    expect(empty.updatedAt).toBeUndefined();

    const failed = buildChildDayView(
      cfg.children[0],
      {
        child: cfg.children[0],
        messages: [],
        unassignedMessages: [],
        loading: false,
        refreshing: false,
        stale: false,
        error: "offline",
        dataVersion: 0,
      },
      "2026-12-21",
      cfg,
      "Europe/Berlin",
    );
    expect(failed.error).toBe("offline");
    expect(failed.loading).toBe(false);
    expect(failed.lessons).toEqual([]);
  });

  it("re-evaluates keyword exams from cached data when exam settings change", async () => {
    const raw: RawRestTimetable = {
      format: 1,
      days: [
        {
          date: "2026-12-21",
          gridEntries: [
            {
              ids: [1],
              duration: { start: "2026-12-21T08:00:00.000+01:00", end: "2026-12-21T08:45:00.000+01:00" },
              type: "NORMAL_TEACHING_PERIOD",
              status: "REGULAR",
              notesAll: "Englisch Test Nr. 2 Thema: Unit 4",
              position1: [{ current: { type: "SUBJECT", longName: "Englisch" } }],
            },
          ],
        },
      ],
    };
    const ctx = setup({ configOverrides: { children: [{ name: "Mia", device_id: DEVICE_IDS.mia }] } });
    ctx.harness.setTimetableImpl(async () => cloneRaw(raw));
    ctx.manager.loadWeek(WEEK);
    await flush();
    const child = ctx.config.children[0];
    const state = ctx.manager.getState(child.id);
    const callsBefore = ctx.harness.timetableCalls.length;

    const enabled = buildChildDayView(child, state, "2026-12-21", ctx.config, "Europe/Berlin");
    expect(enabled.lessons[0].exam).toMatchObject({ confirmed: false, source: "keyword" });

    const disabledConfig = normalizeConfig({
      children: [{ name: "Mia", device_id: DEVICE_IDS.mia }],
      exam_detection: { enabled: false },
    });
    const disabled = buildChildDayView(child, state, "2026-12-21", disabledConfig, "Europe/Berlin");
    expect(disabled.lessons[0].exam).toBeUndefined();
    expect(ctx.harness.timetableCalls.length).toBe(callsBefore);
  });

  it("attaches calendar-only exam suspicion to the matching lesson without a timetable refresh", async () => {
    const raw: RawRestTimetable = {
      format: 1,
      days: [
        {
          date: "2026-12-21",
          gridEntries: [
            {
              ids: [1],
              duration: { start: "2026-12-21T07:45:00.000+01:00", end: "2026-12-21T09:15:00.000+01:00" },
              type: "NORMAL_TEACHING_PERIOD",
              status: "REGULAR",
              position1: [{ current: { type: "SUBJECT", longName: "Mathematik" } }],
            },
            {
              ids: [2],
              duration: { start: "2026-12-21T09:30:00.000+01:00", end: "2026-12-21T11:00:00.000+01:00" },
              type: "NORMAL_TEACHING_PERIOD",
              status: "REGULAR",
              position1: [{ current: { type: "SUBJECT", longName: "Physik" } }],
            },
          ],
        },
      ],
    };
    const ctx = setup({
      configOverrides: {
        children: [
          {
            name: "Lea",
            device_id: DEVICE_IDS.lea,
            messages_entity: "calendar.lea_untis_prufungen",
          },
        ],
      },
    });
    ctx.harness.setTimetableImpl(async () => cloneRaw(raw));
    ctx.manager.loadWeek(WEEK);
    await flush();
    const child = ctx.config.children[0];
    const state = ctx.manager.getState(child.id);
    const view = buildChildDayView(child, state, "2026-12-21", ctx.config, "Europe/Berlin");
    expect(view.lessons[0].exam).toMatchObject({ confirmed: false, source: "calendar" });
    expect(view.lessons[1].exam).toBeUndefined();
    expect(view.unassignedMessages).toHaveLength(1);
  });

  it("ignores calendar events when a child has no matching messages", () => {
    const [msg] = normalizeCalendarMessages(SAMPLE_CALENDAR_EVENTS, "lea", "Europe/Berlin");
    expect(msg.id).toContain("lea:msg:2026-12-21");
  });
});

describe("date helpers in child-manager", () => {
  it("returns Monday to Friday for a week", () => {
    expect(getDefaultWeekEnd("2026-12-21")).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
    ]);
  });

  it("derives the school date in the given time zone", () => {
    expect(currentSchoolDate("Europe/Berlin", new Date("2026-12-21T23:30:00Z"))).toBe("2026-12-22");
    expect(currentSchoolDate("America/New_York", new Date("2026-12-21T23:30:00Z"))).toBe("2026-12-21");
  });
});
