import { CircleGauge } from "lucide-react";
import { BubbleDetails } from "@/components/analysis/BubbleDetails";
import { BUBBLE_ZONE_LABELS, classifyBubble } from "@/lib/analysis/score";
import { Amount } from "@/components/ui/Amount";
import { Hint } from "@/components/ui/Hint";
import { formatSignedPercent } from "@/lib/formatters";
import type { BubbleAnalysis } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

export function BubbleCard({ analysis }: { analysis: BubbleAnalysis | null }) {
  const zone = analysis ? classifyBubble(analysis.percent) : null;
  const tone = analysis ? (analysis.percent < 0 ? "negative" : analysis.percent > 0 ? "positive" : "neutral") : "neutral";

  return (
    <section className="surface h-full p-4 sm:p-5" aria-labelledby="bubble-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CircleGauge className="size-4 text-[var(--gold)]" aria-hidden="true" />
            <h2 id="bubble-title" className="text-sm font-bold">حباب آبشده</h2>
            <Hint text="اگر آبشده بازار ارزان‌تر از ارزش جهانی‌اش (اونس × دلار) باشد حباب منفی است و معمولاً زمان مناسب‌تری برای خرید است؛ حباب مثبت یعنی گران‌تر از ارزش واقعی." />
          </div>
          <p className="mt-1 text-[11.5px] leading-5 text-[var(--muted)]">اختلاف قیمت آبشده بازار با ارزش تئوریک آن</p>
        </div>
        <span
          className={cn(
            "shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11.5px] font-bold",
            tone === "negative" && "border-[var(--buy)]/30 bg-[var(--buy)]/10 text-[var(--buy)]",
            tone === "positive" && "border-[var(--sell)]/30 bg-[var(--sell)]/10 text-[var(--sell)]",
            tone === "neutral" && "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]"
          )}
        >
          {zone ? BUBBLE_ZONE_LABELS[zone] : "داده کافی نیست"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
        <Amount value={analysis?.amount} signed className="text-2xl font-black" />
        <p className="numeric pb-0.5 text-sm font-black text-[var(--gold-soft)]">{formatSignedPercent(analysis?.percent)}</p>
      </div>

      {analysis ? <BubbleDetails analysis={analysis} /> : <p className="mt-5 text-xs text-[var(--muted)]">ورودی کافی برای محاسبه حباب موجود نیست.</p>}
    </section>
  );
}
