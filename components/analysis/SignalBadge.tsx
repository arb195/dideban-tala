import { SIGNAL_LABELS } from "@/lib/analysis/score";
import type { MarketSignal } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

export function SignalBadge({ signal }: { signal: MarketSignal }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded-lg border px-3 text-xs font-bold",
        (signal === "STRONG_BUY" || signal === "BUY") &&
          "border-[var(--positive)]/30 bg-[var(--positive)]/10 text-[var(--positive)]",
        (signal === "SELL" || signal === "STRONG_SELL") &&
          "border-[var(--negative)]/30 bg-[var(--negative)]/10 text-[var(--negative)]",
        signal === "NEUTRAL" && "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]",
        (signal === "WAIT" || signal === "DATA_UNAVAILABLE") &&
          "border-[var(--warning)]/30 bg-[var(--warning)]/10 text-[var(--warning)]"
      )}
    >
      {SIGNAL_LABELS[signal]}
    </span>
  );
}
