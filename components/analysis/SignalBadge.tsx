import { SIGNAL_LABELS } from "@/lib/analysis/score";
import type { MarketSignal } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

export function SignalBadge({ signal }: { signal: MarketSignal }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded-lg border px-3 text-xs font-bold",
        (signal === "STRONG_BUY" || signal === "BUY") &&
          "border-[var(--buy)]/30 bg-[var(--buy)]/10 text-[var(--buy)]",
        (signal === "SELL" || signal === "STRONG_SELL") &&
          "border-[var(--sell)]/30 bg-[var(--sell)]/10 text-[var(--sell)]",
        (signal === "NEUTRAL" || signal === "WAIT" || signal === "DATA_UNAVAILABLE") &&
          "border-[var(--hold)]/30 bg-[var(--hold)]/10 text-[var(--hold)]"
      )}
    >
      {SIGNAL_LABELS[signal]}
    </span>
  );
}
