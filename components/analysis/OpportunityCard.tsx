import { BarChart3 } from "lucide-react";
import { ConfidenceIndicator } from "@/components/analysis/ConfidenceIndicator";
import { SignalBadge } from "@/components/analysis/SignalBadge";
import { SignalReasons } from "@/components/analysis/SignalReasons";
import type { OpportunityResult } from "@/lib/analysis/types";
import { clamp } from "@/lib/utils";

export function OpportunityCard({ opportunity }: { opportunity: OpportunityResult | null }) {
  const score = opportunity?.score ?? null;
  const displayScore = score === null ? null : Math.round(score);
  const width = score === null ? 0 : clamp(score, 0, 100);

  return (
    <section className="surface relative overflow-hidden p-5 sm:p-6" aria-labelledby="opportunity-title">
      <div className="subtle-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-[var(--gold)]" aria-hidden="true" />
              <h2 id="opportunity-title" className="text-sm font-bold">امتیاز فرصت</h2>
            </div>
            <div className="mt-4 flex items-end gap-2">
              <span className="numeric text-4xl font-black tracking-tight sm:text-5xl">{displayScore ?? "—"}</span>
              <span className="pb-1 text-xs text-[var(--muted)]">/ 100</span>
            </div>
          </div>
          {opportunity ? <SignalBadge signal={opportunity.signal} /> : null}
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]" role="meter" aria-label="امتیاز فرصت" aria-valuemin={0} aria-valuemax={100} aria-valuenow={displayScore ?? undefined}>
          <div className="h-full rounded-full bg-[var(--gold)] transition-[width] duration-500" style={{ width: `${width}%` }} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <ConfidenceIndicator confidence={opportunity?.confidence ?? 0} />
          <span className="text-[11.5px] text-[var(--muted)]">مدل تحلیل: snapshot-v1</span>
        </div>

        {opportunity ? <SignalReasons reasons={opportunity.reasons} warnings={opportunity.warnings} /> : null}

        <p className="mt-5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)]/70 p-3 text-[11.5px] leading-6 text-[var(--muted)]">
          این امتیاز یک شاخص تحلیلی است، نه توصیه قطعی معاملاتی.
        </p>
      </div>
    </section>
  );
}
