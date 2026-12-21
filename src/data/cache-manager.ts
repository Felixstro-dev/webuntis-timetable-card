import type { CachedValue } from "./types";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface CacheSetResult<T> {
  entry: CachedValue<T>;
  changed: boolean;
}

const DEFAULT_STORAGE_KEY = "webuntis-timetable-card:cache:v2";
const DEFAULT_MAX_AGE_MS = 21 * 24 * 60 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 80;

interface PersistedCache {
  version: number;
  entries: Record<string, CachedValue<unknown>>;
}

function stableSignature(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function getBrowserStorage(): StorageLike | undefined {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Storage can be blocked by privacy settings.
  }
  return undefined;
}

/**
 * Central cache with per-entry TTL checks, localStorage persistence and
 * in-flight request de-duplication. A cache entry is retained even when a
 * later request fails, so callers can keep showing the last known data.
 */
export class CacheManager {
  private readonly entries = new Map<string, CachedValue<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(
    private readonly storage?: StorageLike,
    private readonly storageKey: string = DEFAULT_STORAGE_KEY,
    private readonly now: () => number = () => Date.now(),
  ) {
    this.load();
  }

  get<T>(key: string): CachedValue<T> | undefined {
    const entry = this.entries.get(key);
    if (!entry) {
      return undefined;
    }
    return {
      data: entry.data as T,
      updatedAt: entry.updatedAt,
      signature: entry.signature,
    };
  }

  has(key: string): boolean {
    return this.entries.has(key);
  }

  set<T>(key: string, data: T, updatedAt: number = this.now()): CacheSetResult<T> {
    this.pruneEntries();
    const signature = stableSignature(data);
    const previous = this.entries.get(key);
    const changed = !previous || previous.signature !== signature;
    const entry: CachedValue<T> = { data, updatedAt, signature };
    this.entries.set(key, entry as CachedValue<unknown>);
    this.persist();
    return {
      entry: { data, updatedAt, signature },
      changed,
    };
  }

  /**
   * Drops entries older than maxAgeMs and, if necessary, the oldest entries
   * above maxEntries so localStorage does not grow without bounds.
   */
  prune(options: { maxAgeMs?: number; maxEntries?: number } = {}): number {
    const removed = this.pruneEntries(options);
    if (removed > 0) {
      this.persist();
    }
    return removed;
  }

  private pruneEntries(
    options: { maxAgeMs?: number; maxEntries?: number } = {},
  ): number {
    const maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
    const maxEntries = Math.max(1, Math.floor(options.maxEntries ?? DEFAULT_MAX_ENTRIES));
    const now = this.now();
    let removed = 0;
    for (const [key, entry] of [...this.entries.entries()]) {
      if (now - entry.updatedAt > maxAgeMs) {
        this.entries.delete(key);
        removed += 1;
      }
    }
    if (this.entries.size > maxEntries) {
      const oldest = [...this.entries.entries()].sort(
        (a, b) => a[1].updatedAt - b[1].updatedAt,
      );
      const excess = this.entries.size - maxEntries;
      for (let index = 0; index < excess; index += 1) {
        this.entries.delete(oldest[index][0]);
        removed += 1;
      }
    }
    return removed;
  }

  isFresh(
    entry: Pick<CachedValue<unknown>, "updatedAt"> | undefined,
    ttlSeconds: number,
  ): boolean {
    if (!entry) {
      return false;
    }
    const maxAgeMs = Math.max(0, ttlSeconds) * 1000;
    return this.now() - entry.updatedAt <= maxAgeMs;
  }

  isFreshKey(key: string, ttlSeconds: number): boolean {
    return this.isFresh(this.entries.get(key), ttlSeconds);
  }

  delete(key: string): void {
    this.entries.delete(key);
    this.persist();
  }

  clear(): void {
    this.entries.clear();
    this.inFlight.clear();
    this.persist();
  }

  /**
   * Shares one promise for identical concurrent requests. The entry is removed
   * once the request settles, regardless of success or failure.
   */
  dedupe<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(key);
    if (existing) {
      return existing as Promise<T>;
    }
    const promise = loader().finally(() => {
      this.inFlight.delete(key);
    });
    this.inFlight.set(key, promise);
    return promise;
  }

  hasInFlight(key: string): boolean {
    return this.inFlight.has(key);
  }

  private load(): void {
    if (!this.storage) {
      return;
    }
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !("entries" in parsed) ||
        typeof (parsed as PersistedCache).entries !== "object"
      ) {
        return;
      }
      const entries = (parsed as PersistedCache).entries ?? {};
      for (const [key, value] of Object.entries(entries)) {
        if (
          value &&
          typeof value === "object" &&
          typeof value.updatedAt === "number" &&
          typeof value.signature === "string" &&
          "data" in value
        ) {
          this.entries.set(key, value as CachedValue<unknown>);
        }
      }
      this.pruneEntries();
    } catch {
      // Ignore corrupt or unavailable cache storage; fresh data will be fetched.
    }
  }

  private persist(): void {
    if (!this.storage) {
      return;
    }
    try {
      const payload: PersistedCache = {
        version: 2,
        entries: Object.fromEntries(this.entries.entries()),
      };
      this.storage.setItem(this.storageKey, JSON.stringify(payload));
    } catch {
      // Quota errors must never break the card.
    }
  }
}

export const sharedCache = new CacheManager(getBrowserStorage());
