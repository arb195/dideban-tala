import type { CSSProperties } from "react";
import { CirclePause, ShieldCheck, TrendingDown, TrendingUp, TriangleAlert, CheckCircle2 } from "lucide-react";
import { ACTION_ZONES, getActionCopy, type MarketAction } from "@/lib/analysis/action";
import type { OpportunityResult } from "@/lib/analysis/types";
import { clamp, cn } from "@/lib/utils";
import { Hint } from "@/components/ui/Hint";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

function AnimatedScore({ value }: { value: number | null }) {
  const { display } = useAnimatedNumber(value, { countUpOnMount: true, mountFrom: 0, duration: 900 });
  return <span className="numeric text-4xl font-black text-[var(--accent)]">{display === null ? "—" : Math.round(display)}</span>;
}

const ACTION_COLOR: Record<MarketAction, string> = {
  BUY: "var(--buy)",
  SELL: "var(--sell)",
  HOLD: "var(--hold)"
};

const ACTION_ICON = {
  BUY: TrendingUp,
  SELL: TrendingDown,
  HOLD: CirclePause
} as const;

const ZONES: Array<{ action: MarketAction; label: string; width: number }> = [
  { action: "SELL", label: "فروش", width: ACTION_ZONES.SELL_MAX },
  { action: "HOLD", label: "کاری نکنید", width: ACTION_ZONES.BUY_MIN - ACTION_ZONES.SELL_MAX },
  { action: "BUY", label: "خرید", width: 100 - ACTION_ZONES.BUY_MIN }
];

export function ActionVerdict({ opportunity }: { opportunity: OpportunityResult | null }) {
  const signal = opportunity?.signal ?? "DATA_UNAVAILABLE";
  const copy = getActionCopy(signal);
  const Icon = ACTION_ICON[copy.action];
  const score = opportunity?.score ?? null;
  const displayScore = score === null ? null : Math.round(score);
  const confidence = Math.round(opportunity?.confidence ?? 0);
  const reasons = opportunity?.reasons.slice(0, 3) ?? [];
  const warnings = opportunity?.warnings.slice(0, 2) ?? [];

  return (
    <section
      className="verdict relative overflow-hidden rounded-[var(--radius)] border p-5 sm:p-7"
      style={{ "--accent": ACTION_COLOR[copy.action] } as CSSProperties}
      aria-labelledby="verdict-title"
      aria-live="polite"
    >
      <div className="relative grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
        {/* Verdict */}
        <div>
          <p className="text-xs font-semibold text-[var(--muted)]">پیشنهاد دیدبان برای همین لحظه</p>
          <div className="mt-3 flex items-center gap-4">
            <span className="verdict-icon grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--on-action)] shadow-[0_10px_28px_-12px_var(--accent)] sm:size-16">
              <Icon className="size-7 sm:size-8" strokeWidth={2.4} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="verdict-title" className="text-2xl font-black leading-tight text-[var(--accent)] sm:text-4xl">
                {copy.title}
              </h2>
              <span className="mt-2 inline-flex items-center rounded-md border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2 py-0.5 text-[12.5px] font-bold text-[var(--accent)]">
                {copy.tag}
              </span>
            </div>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--text)]/85">{copy.description}</p>

          {reasons.length > 0 || warnings.length > 0 ? (
            <ul className="mt-4 space-y-1.5">
              {reasons.map((reason, index) => (
                <li key={`r-${index}`} className="flex items-start gap-2 text-xs leading-6 text-[var(--muted)]">
                  <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{reason}</span>
                </li>
              ))}
              {warnings.map((warning, index) => (
                <li key={`w-${index}`} className="flex items-start gap-2 text-xs leading-6 text-[var(--muted)]">
                  <TriangleAlert className="mt-1 size-3.5 shrink-0 text-[var(--hold)]" aria-hidden="true" />
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Gauge */}
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg)]/60 p-4 sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="flex items-center gap-1 text-[12.5px] text-[var(--muted)]">امتیاز فرصت<Hint text="عددی بین ۰ تا ۱۰۰ که از حباب آبشده (۷۵٪) و حرکت روزانه طلا، دلار و اونس (۲۵٪) ساخته می‌شود. بالاتر یعنی شرایط خرید مساعدتر." /></p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <AnimatedScore value={displayScore} />
                <span className="numeric text-xs text-[var(--muted)]">/ 100</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[12.5px] text-[var(--muted)]" aria-label={`اطمینان داده ${confidence} درصد`}>
              <ShieldCheck className="size-3.5 text-[var(--gold)]" aria-hidden="true" />
              اطمینان داده
              <strong className="numeric text-[var(--text)]">{confidence}٪</strong>
            </div>
          </div>

          <div
            className="relative mt-6"
            role="meter"
            aria-label="امتیاز فرصت روی طیف فروش تا خرید"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayScore ?? undefined}
          >
            <div className="flex h-3 gap-1">
              {ZONES.map((zone) => (
                <span
                  key={zone.action}
                  className={cn(
                    "bar-grow h-full rounded-full transition-opacity duration-300",
                    zone.action === copy.action ? "opacity-100" : "opacity-30"
                  )}
                  style={{ width: `${zone.width}%`, background: ACTION_COLOR[zone.action] }}
                />
              ))}
            </div>
            {score !== null ? (
              <span
                className="marker-pop marker-glide absolute top-1/2 -mt-2.5 size-5 rounded-full border-[3px] border-[var(--bg)] bg-[var(--text)] shadow-[0_0_0_2px_var(--accent),0_4px_10px_rgba(0,0,0,.35)]"
                style={{ insetInlineStart: `calc(${clamp(score, 0, 100)}% - 10px)` }}
                aria-hidden="true"
              />
            ) : null}
          </div>

          <div className="mt-3 flex gap-1 text-[12.5px]">
            {ZONES.map((zone) => {
              const active = zone.action === copy.action;
              return (
                <span
                  key={zone.action}
                  className={cn("text-center", active ? "font-black" : "text-[var(--muted)]")}
                  style={{ width: `${zone.width}%`, color: active ? ACTION_COLOR[zone.action] : undefined }}
                >
                  {zone.label}
                </span>
              );
            })}
          </div>

          <p className="mt-5 border-t border-[var(--border-soft)] pt-3 text-[11.5px] leading-5 text-[var(--muted)]">
            این پیشنهاد بر اساس حباب آبشده و حرکت روزانه بازار محاسبه می‌شود و توصیه قطعی معاملاتی نیست.
          </p>
        </div>
      </div>
    </section>
  );
}
