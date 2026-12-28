import { classifySnapshotAge } from "@/lib/market/freshness";
import { cn } from "@/lib/utils";

function getFreshness(generatedAt: string, hasStaleData: boolean) {
  const age = classifySnapshotAge(generatedAt, Date.now());
  if (age === "unknown") return { label: "زمان نامعتبر", tone: "muted" as const };
  if (age === "fresh" && !hasStaleData) return { label: "داده به‌روز", tone: "good" as const };
  if (age !== "old") return { label: "داده با تأخیر", tone: "warn" as const };
  return { label: "داده قدیمی", tone: "bad" as const };
}

/** "1405/07/20 14:00:01" → "14:00" */
function shortTime(jalali: string) {
  const time = jalali.trim().split(/\s+/)[1];
  return time ? time.split(":").slice(0, 2).join(":") : jalali;
}

/** Compact freshness pill: coloured dot + state + time; full date on hover. */
export function UpdateStatus({
  generatedAt,
  generatedAtJalali,
  hasStaleData
}: {
  generatedAt: string;
  generatedAtJalali: string;
  hasStaleData: boolean;
}) {
  const state = getFreshness(generatedAt, hasStaleData);
  const full = `${state.label} · آخرین بروزرسانی ${generatedAtJalali || "—"}`;

  return (
    <span className={cn("status-pill", `status-pill-${state.tone}`)} data-tip={full} tabIndex={0} aria-label={full}>
      <span className="status-pill-dot" aria-hidden="true" />
      <span className="status-pill-label">{state.label.replace("داده ", "")}</span>
      <span className="numeric status-pill-time">{generatedAtJalali ? shortTime(generatedAtJalali) : "—"}</span>
    </span>
  );
}
