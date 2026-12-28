/** The upstream feed publishes a new snapshot about every 30 minutes. */
export const FRESH_MAX_MINUTES = 45;
export const DELAYED_MAX_MINUTES = 120;

/** Past this age a newer snapshot should already exist upstream (30 minutes + publishing delay). */
export const UPDATE_DUE_MINUTES = 35;

export type SnapshotAge = "fresh" | "delayed" | "old" | "unknown";

/** Minutes since the snapshot was generated; null when the timestamp is unusable. */
export function snapshotAgeMinutes(generatedAt: string, now: number): number | null {
  const time = Date.parse(generatedAt);
  if (!Number.isFinite(time)) return null;
  return Math.max(0, (now - time) / 60_000);
}

export function classifySnapshotAge(generatedAt: string, now: number): SnapshotAge {
  const minutes = snapshotAgeMinutes(generatedAt, now);
  if (minutes === null) return "unknown";
  if (minutes <= FRESH_MAX_MINUTES) return "fresh";
  if (minutes <= DELAYED_MAX_MINUTES) return "delayed";
  return "old";
}

export function isUpdateDue(generatedAt: string, now: number) {
  const minutes = snapshotAgeMinutes(generatedAt, now);
  return minutes === null || minutes > UPDATE_DUE_MINUTES;
}
