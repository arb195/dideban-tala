import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyAgeGate,
  OLD_SNAPSHOT_CONFIDENCE_MAX,
  OLD_SNAPSHOT_WARNING
} from "@/lib/analysis/age-gate";
import { classifySnapshotAge, isUpdateDue } from "@/lib/market/freshness";

const NOW = Date.parse("2026-12-28T19:05:00.000Z");
const minutesAgo = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

function item(symbol: string, price: number, currency = "IRT", changePct = 0.5) {
  return {
    symbol,
    name_fa: symbol,
    currency,
    unit: "unit",
    unit_size: 1,
    price,
    open: price,
    high: price,
    low: price,
    prev_close: price,
    change: 0,
    change_pct: changePct,
    timestamp: minutesAgo(5),
    timestamp_tehran: null,
    timestamp_jalali: null,
    stale: false,
    quality: []
  };
}

/** Melted gold 2% below its theoretical value: a clear buy signal when the data is current. */
function payload(generatedAt: string, gold18 = 25_000_000) {
  return {
    data: {
      generated_at: generatedAt,
      generated_at_jalali: "1405/10/07 22:30:01",
      categories: {
        gold: [
          item("GOLD_18K_IRR", gold18),
          item("GOLD_MELTED_TRANSFER", 98_000_000),
          item("GOLD_17", 100_000_000),
          item("XAU_USD", 3_584.33, "USD")
        ],
        currency: [item("USD_IRR_FREE", 267_114)]
      }
    }
  };
}

const json = (body: unknown) => new Response(JSON.stringify(body));

type FetchInit = RequestInit & { next?: { revalidate?: number } };
const isDirect = (init?: FetchInit) => init?.cache === "no-store";

/** Fresh module per test, because the provider remembers its last direct request. */
async function loadProvider(respond: (init?: FetchInit) => Response | Promise<Response>) {
  const fetchMock = vi.fn(async (_url: string, init?: FetchInit) => respond(init));
  vi.stubGlobal("fetch", fetchMock);
  vi.resetModules();
  const provider = await import("@/lib/market/provider");
  return { ...provider, fetchMock };
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("snapshot age", () => {
  it("classifies by minutes since generation", () => {
    expect(classifySnapshotAge(minutesAgo(45), NOW)).toBe("fresh");
    expect(classifySnapshotAge(minutesAgo(46), NOW)).toBe("delayed");
    expect(classifySnapshotAge(minutesAgo(120), NOW)).toBe("delayed");
    expect(classifySnapshotAge(minutesAgo(121), NOW)).toBe("old");
    expect(classifySnapshotAge("not a date", NOW)).toBe("unknown");
  });

  it("expects a newer snapshot after the 30-minute cycle plus a margin", () => {
    expect(isUpdateDue(minutesAgo(35), NOW)).toBe(false);
    expect(isUpdateDue(minutesAgo(36), NOW)).toBe(true);
    expect(isUpdateDue("not a date", NOW)).toBe(true);
  });
});

describe("age gate", () => {
  async function snapshotFrom(generatedAt: string) {
    const { buildMarketSnapshot } = await import("@/lib/market/provider");
    return buildMarketSnapshot(payload(generatedAt));
  }

  it("leaves current and slightly delayed snapshots untouched", async () => {
    for (const minutes of [5, 120]) {
      const snapshot = await snapshotFrom(minutesAgo(minutes));
      expect(snapshot.opportunity?.signal).toBe("BUY");
      expect(applyAgeGate(snapshot, NOW)).toBe(snapshot);
    }
  });

  it("withdraws the buy signal and lowers confidence on an old snapshot", async () => {
    const snapshot = await snapshotFrom(minutesAgo(8 * 60));
    const gated = applyAgeGate(snapshot, NOW);

    expect(snapshot.opportunity?.signal).toBe("BUY");
    expect(gated.opportunity?.signal).toBe("WAIT");
    expect(gated.opportunity?.confidence).toBe(OLD_SNAPSHOT_CONFIDENCE_MAX);
    expect(gated.opportunity?.warnings[0]).toBe(OLD_SNAPSHOT_WARNING);
    expect(gated.health.hasStaleData).toBe(true);
    expect(gated.health.confidence).toBe(OLD_SNAPSHOT_CONFIDENCE_MAX);
    expect(gated.gold18?.price).toBe(snapshot.gold18?.price);
  });

  it("gives the same result when applied on the server and again in the browser", async () => {
    const once = applyAgeGate(await snapshotFrom(minutesAgo(300)), NOW);
    expect(applyAgeGate(once, NOW)).toEqual(once);
  });

  it("keeps 'not enough data' as it is", async () => {
    const snapshot = await snapshotFrom(minutesAgo(300));
    const opportunity = { ...snapshot.opportunity!, signal: "DATA_UNAVAILABLE" as const };
    expect(applyAgeGate({ ...snapshot, opportunity }, NOW).opportunity?.signal).toBe(
      "DATA_UNAVAILABLE"
    );
  });
});

describe("market provider caching", () => {
  it("uses the cached copy while it is current", async () => {
    const { getMarketSnapshot, fetchMock } = await loadProvider(() => json(payload(minutesAgo(10))));
    const snapshot = await getMarketSnapshot();
    expect(snapshot.opportunity?.signal).toBe("BUY");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("replaces an expired cached copy with the live feed", async () => {
    const { getMarketSnapshot, fetchMock } = await loadProvider((init) =>
      json(isDirect(init) ? payload(minutesAgo(5), 25_162_749) : payload(minutesAgo(485), 24_693_000))
    );
    const snapshot = await getMarketSnapshot();
    expect(snapshot.gold18?.price).toBe(25_162_749);
    expect(snapshot.generatedAt).toBe(minutesAgo(5));
    // Without a signal Next.js would return the cached response again.
    expect(fetchMock.mock.calls[1]?.[1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it("falls back to the cached copy, without advice, when the live feed fails", async () => {
    const { getMarketSnapshot } = await loadProvider((init) =>
      isDirect(init) ? new Response("", { status: 503 }) : json(payload(minutesAgo(485)))
    );
    const snapshot = await getMarketSnapshot();
    expect(snapshot.generatedAt).toBe(minutesAgo(485));
    expect(snapshot.opportunity?.signal).toBe("WAIT");
  });

  it("shares one direct request while the feed itself is late", async () => {
    const { getMarketSnapshot, fetchMock } = await loadProvider(() => json(payload(minutesAgo(60))));
    await Promise.all([getMarketSnapshot(), getMarketSnapshot()]);
    await getMarketSnapshot();
    const direct = () => fetchMock.mock.calls.filter(([, init]) => isDirect(init)).length;
    expect(direct()).toBe(1);

    vi.setSystemTime(NOW + 61_000);
    await getMarketSnapshot();
    expect(direct()).toBe(2);
  });
});
