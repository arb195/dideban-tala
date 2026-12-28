import { classifySnapshotAge } from "@/lib/market/freshness";
import type { MarketSnapshot } from "@/lib/market/types";

/** Below the 60 that a buy/sell label needs (see buildOpportunityResult). */
export const OLD_SNAPSHOT_CONFIDENCE_MAX = 40;
export const OLD_SNAPSHOT_WARNING = "قیمت‌ها قدیمی هستند و ممکن است با بازار فعلی فرق داشته باشند.";

/**
 * Withdraws the buy/sell advice once the whole snapshot is too old to act on.
 *
 * The upstream `stale` flags are frozen inside the snapshot, so they cannot tell
 * that a cached copy has aged. This runs on the server and again in the browser,
 * where a page can stay open (or offline) for hours. Applying it twice is safe.
 */
export function applyAgeGate(snapshot: MarketSnapshot, now: number): MarketSnapshot {
  const age = classifySnapshotAge(snapshot.generatedAt, now);
  if (age === "fresh" || age === "delayed") return snapshot;

  const { opportunity, health } = snapshot;
  const withWarning = (warnings: string[]) => [...new Set([OLD_SNAPSHOT_WARNING, ...warnings])];

  return {
    ...snapshot,
    opportunity: opportunity && {
      ...opportunity,
      signal: opportunity.signal === "DATA_UNAVAILABLE" ? "DATA_UNAVAILABLE" : "WAIT",
      confidence: Math.min(opportunity.confidence, OLD_SNAPSHOT_CONFIDENCE_MAX),
      warnings: withWarning(opportunity.warnings)
    },
    health: {
      hasStaleData: true,
      confidence: Math.min(health.confidence, OLD_SNAPSHOT_CONFIDENCE_MAX),
      warnings: withWarning(health.warnings)
    }
  };
}
