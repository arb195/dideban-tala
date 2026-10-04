import { CircleGauge } from "lucide-react";
import { BubbleDetails } from "@/components/analysis/BubbleDetails";
import { BUBBLE_ZONE_LABELS, classifyBubble } from "@/lib/analysis/score";
import { formatSignedPercent, formatSignedToman } from "@/lib/formatters";
import type { BubbleAnalysis } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

export function BubbleCard({ analysis }: { analysis: BubbleAnalysis | null }) {
  const zone = analysis ? classifyBubble(analysis.percent) : null;
  const tone = analysis ? (analysis.percent < 0 ? "negative" : analysis.percent > 0 ? "positive" : "neutral") : "neutral";

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="bubble-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CircleGauge className="size-4 text-[var(--gold)]" aria-hidden="true" />
            <h2 id="bubble-title" className="text-sm font-bold">حباب آبشده</h2>
          </div>
          <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">اختلاف قیمت آبشده بازار با ارزش تئوریک آن</p>
        </div>
        <span
          className={cn(
            "rounded-lg border px-2.5 py-1 text-[10px] font-bold",
            tone === "negative" && "border-[var(--positive)]/25 bg-[var(--positive)]/10 text-[var(--positive)]",
            tone === "positive" && "border-[var(--negative)]/25 bg-[var(--negative)]/10 text-[var(--negative)]",
            tone === "neutral" && "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]"
          )}
        >
          {zone ? BUBBLE_ZONE_LABELS[zone] : "داده کافی نیست"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
        <p className="numeric text-2xl font-black">{formatSignedToman(analysis?.amount)}</p>
        <p className="numeric pb-0.5 text-sm font-black text-[var(--gold-soft)]">{formatSignedPercent(analysis?.percent)}</p>
      </div>

      {analysis ? <BubbleDetails analysis={analysis} /> : <p className="mt-5 text-xs text-[var(--muted)]">ورودی کافی برای محاسبه حباب موجود نیست.</p>}
    </section>
  );
}
