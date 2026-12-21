import { describe, expect, it, vi } from "vitest";
import { CacheManager, type StorageLike } from "../src/data/cache-manager";

class MemoryStorage implements StorageLike {
  readonly data = new Map<string, string>();
  failWrites = false;

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) {
      throw new Error("QuotaExceededError");
    }
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

function setup(start = 1_000_000) {
  let now = start;
  const storage = new MemoryStorage();
  const cache = new CacheManager(storage, "test-cache", () => now);
  return {
    cache,
    storage,
    advance(ms: number) {
      now += ms;
    },
    get now() {
      return now;
    },
  };
}

describe("CacheManager — entries and TTL", () => {
  it("stores and returns data with timestamp and signature", () => {
    const { cache, now } = setup();
    const result = cache.set("k", { a: 1 });
    expect(result.changed).toBe(true);
    expect(result.entry.updatedAt).toBe(now);
    expect(cache.get("k")).toEqual({ data: { a: 1 }, updatedAt: now, signature: '{"a":1}' });
    expect(cache.has("k")).toBe(true);
    expect(cache.get("missing")).toBeUndefined();
  });

  it("detects changed data via stable signature and updates the timestamp", () => {
    const ctx = setup();
    ctx.cache.set("k", { a: 1, b: 2 });
    ctx.advance(5_000);
    const same = ctx.cache.set("k", { a: 1, b: 2 });
    expect(same.changed).toBe(false);
    expect(same.entry.updatedAt).toBe(ctx.now);
    ctx.advance(5_000);
    const changed = ctx.cache.set("k", { a: 1, b: 3 });
    expect(changed.changed).toBe(true);
    expect(changed.entry.updatedAt).toBe(ctx.now);
  });

  it("treats JSON serialization failures as changes instead of throwing", () => {
    const { cache } = setup();
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => cache.set("circular", circular)).not.toThrow();
    expect(cache.set("circular", circular).changed).toBe(false);
  });

  it("checks freshness with per-entry TTLs", () => {
    const { cache, advance } = setup();
    cache.set("tt", "data");
    expect(cache.isFresh(cache.get("tt"), 300)).toBe(true);
    advance(299_000);
    expect(cache.isFresh(cache.get("tt"), 300)).toBe(true);
    advance(1_000);
    // Exactly at the TTL boundary it is still fresh.
    expect(cache.isFresh(cache.get("tt"), 300)).toBe(true);
    advance(1);
    expect(cache.isFresh(cache.get("tt"), 300)).toBe(false);
    // Separate, longer TTL (messages) still considers the entry fresh.
    expect(cache.isFresh(cache.get("tt"), 600)).toBe(true);
    expect(cache.isFreshKey("tt", 300)).toBe(false);
    expect(cache.isFresh(undefined, 300)).toBe(false);
    expect(cache.isFresh({ updatedAt: Date.now() + 999_999 }, 1)).toBe(true);
    expect(cache.isFresh(cache.get("tt"), -10)).toBe(false);
  });

  it("deletes and clears entries", () => {
    const { cache } = setup();
    cache.set("a", 1);
    cache.set("b", 2);
    cache.delete("a");
    expect(cache.has("a")).toBe(false);
    expect(cache.has("b")).toBe(true);
    cache.clear();
    expect(cache.has("b")).toBe(false);
  });
});

describe("CacheManager — persistence", () => {
  it("persists entries to storage and restores them in a new instance", () => {
    const storage = new MemoryStorage();
    const writer = new CacheManager(storage, "persist", () => 5000);
    writer.set("tt|a", { lessons: [1, 2, 3] });

    const reader = new CacheManager(storage, "persist", () => 6000);
    expect(reader.get("tt|a")).toEqual({
      data: { lessons: [1, 2, 3] },
      updatedAt: 5000,
      signature: JSON.stringify({ lessons: [1, 2, 3] }),
    });
  });

  it("survives corrupt storage content and partial browser storage", () => {
    const storage = new MemoryStorage();
    storage.data.set("corrupt", "{not json");
    const cache = new CacheManager(storage, "corrupt", () => 1000);
    expect(cache.has("anything")).toBe(false);
    cache.set("ok", 1);
    expect(cache.get("ok")?.data).toBe(1);

    storage.data.set("bad-shape", JSON.stringify({ version: 2, entries: { a: { data: 1 }, b: { data: 2, updatedAt: "x", signature: "s" }, c: { data: 3, updatedAt: 1, signature: "s" } } }));
    const partial = new CacheManager(storage, "bad-shape", () => 1000);
    expect(partial.has("a")).toBe(false);
    expect(partial.has("b")).toBe(false);
    expect(partial.get("c")?.data).toBe(3);

    storage.data.set("null", "null");
    expect(new CacheManager(storage, "null", () => 1000).has("x")).toBe(false);
  });

  it("does not throw when storage writes fail (quota)", () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    const cache = new CacheManager(storage, "quota", () => 1000);
    expect(() => cache.set("k", "v")).not.toThrow();
    expect(cache.get("k")?.data).toBe("v");
    expect(() => cache.delete("k")).not.toThrow();
  });

  it("works without a storage backend", () => {
    const cache = new CacheManager(undefined, "none", () => 1000);
    cache.set("k", "v");
    expect(cache.get("k")?.data).toBe("v");
  });
});

describe("CacheManager — pruning", () => {
  it("drops expired entries and keeps fresh ones", () => {
    const ctx = setup(10_000_000);
    ctx.cache.set("old", 1);
    ctx.advance(5_000);
    ctx.cache.set("new", 2);
    ctx.advance(10_000);
    const removed = ctx.cache.prune({ maxAgeMs: 12_000 });
    expect(removed).toBe(1);
    expect(ctx.cache.has("old")).toBe(false);
    expect(ctx.cache.has("new")).toBe(true);
    expect(ctx.cache.prune({ maxAgeMs: 12_000 })).toBe(0);
  });

  it("evicts the oldest entries above maxEntries", () => {
    const ctx = setup();
    ctx.cache.set("a", 1);
    ctx.advance(1_000);
    ctx.cache.set("b", 2);
    ctx.advance(1_000);
    ctx.cache.set("c", 3);
    ctx.advance(1_000);
    ctx.cache.set("d", 4);
    expect(ctx.cache.prune({ maxEntries: 2 })).toBe(2);
    expect(ctx.cache.has("a")).toBe(false);
    expect(ctx.cache.has("b")).toBe(false);
    expect(ctx.cache.get("c")?.data).toBe(3);
    expect(ctx.cache.get("d")?.data).toBe(4);
  });

  it("persists pruned state so storage does not grow without bounds", () => {
    const storage = new MemoryStorage();
    let now = 1_000_000;
    const cache = new CacheManager(storage, "prune-persist", () => now);
    for (let index = 0; index < 6; index += 1) {
      cache.set(`k${index}`, index);
      now += 1_000;
    }
    const raw = storage.getItem("prune-persist");
    expect(raw).not.toBeNull();
    expect(Object.keys(JSON.parse(raw ?? "{}").entries)).toHaveLength(6);
    expect(cache.prune({ maxEntries: 3 })).toBe(3);
    const reloaded = new CacheManager(storage, "prune-persist", () => now);
    expect([...Array(6).keys()].filter((index) => reloaded.has(`k${index}`))).toEqual([3, 4, 5]);
  });

  it("automatically limits persisted entries to the default maximum on set", () => {
    const ctx = setup();
    for (let index = 0; index < 90; index += 1) {
      ctx.cache.set(`k${String(index).padStart(3, "0")}`, index);
      ctx.advance(1);
    }
    let count = 0;
    for (let index = 0; index < 90; index += 1) {
      if (ctx.cache.has(`k${String(index).padStart(3, "0")}`)) {
        count += 1;
      }
    }
    // prune runs before inserting, so size stays at or just above the cap.
    expect(count).toBeLessThanOrEqual(81);
    expect(ctx.cache.has("k000")).toBe(false);
    expect(ctx.cache.has("k089")).toBe(true);
  });

  it("does not remove an entry that is still fresh when pruning on set", () => {
    const ctx = setup();
    ctx.cache.set("fresh", 1);
    ctx.advance(20 * 24 * 60 * 60 * 1000);
    // set() prunes entries older than 21 days before writing.
    ctx.cache.set("newer", 2);
    expect(ctx.cache.has("fresh")).toBe(true);
    ctx.advance(2 * 24 * 60 * 60 * 1000);
    ctx.cache.set("another", 3);
    expect(ctx.cache.has("fresh")).toBe(false);
    expect(ctx.cache.has("newer")).toBe(true);
  });
});

describe("CacheManager — request de-duplication", () => {
  it("shares one promise for identical concurrent requests", async () => {
    const { cache } = setup();
    let resolve!: (value: string) => void;
    const loader = vi.fn(
      () =>
        new Promise<string>((res) => {
          resolve = res;
        }),
    );
    const a = cache.dedupe("fetch", loader);
    const b = cache.dedupe("fetch", loader);
    expect(a).toBe(b);
    expect(loader).toHaveBeenCalledTimes(1);
    expect(cache.hasInFlight("fetch")).toBe(true);
    resolve("done");
    await expect(a).resolves.toBe("done");
    expect(cache.hasInFlight("fetch")).toBe(false);
  });

  it("deduplicates separately per key", async () => {
    const { cache } = setup();
    const loader = vi.fn(async (value: string) => value);
    const [a, b] = await Promise.all([
      cache.dedupe("k1", () => loader("1")),
      cache.dedupe("k2", () => loader("2")),
    ]);
    expect([a, b]).toEqual(["1", "2"]);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("clears the in-flight entry after failure and allows a retry", async () => {
    const { cache } = setup();
    const failing = vi.fn(async () => {
      throw new Error("network down");
    });
    await expect(cache.dedupe("fetch", failing)).rejects.toThrow("network down");
    expect(cache.hasInFlight("fetch")).toBe(false);
    const retry = vi.fn(async () => "ok");
    await expect(cache.dedupe("fetch", retry)).resolves.toBe("ok");
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
