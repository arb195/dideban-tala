import { ChevronDown } from "lucide-react";
import { formatSignedPercent, formatSignedToman, formatToman } from "@/lib/formatters";
import type { BubbleAnalysis } from "@/lib/analysis/types";

const MARKET_SOURCE_LABELS = {
  GOLD_MELTED_TRANSFER: "آبشده معاملاتی",
  GOLD_MESGHAL_IRR: "مثقال طلا",
  GOLD_FUTURES: "آبشده نقدی / جایگزین"
} as const;

export function BubbleDetails({ analysis }: { analysis: BubbleAnalysis }) {
  return (
    <details className="group mt-4 border-t border-[var(--border-soft)] pt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]">
        جزئیات محاسبه حباب
        <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-4 space-y-2 text-[12.5px]">
        <Row label="قیمت بازار" value={formatToman(analysis.marketPrice)} />
        <Row label="ارزش تئوریک" value={formatToman(analysis.theoreticalPrice)} />
        <Row label="اختلاف" value={formatSignedToman(analysis.amount)} />
        <Row label="درصد حباب" value={formatSignedPercent(analysis.percent)} />
        <Row label="منبع قیمت بازار" value={MARKET_SOURCE_LABELS[analysis.marketSource]} ltr={false} />
        <Row
          label="مرجع تئوریک"
          value={analysis.theoreticalSource === "PROVIDER_GOLD_17" ? "مثقال / بدون حباب منبع" : "محاسبه XAU × USD"}
          ltr={false}
        />
        <Row label="برآورد مستقل" value={formatToman(analysis.theoreticalCalculated)} />
        <Row label="برآورد منبع" value={formatToman(analysis.theoreticalProvider)} />
        {analysis.sourceBubbleAmount !== null ? (
          <Row label="حباب اعلامی منبع" value={formatToman(analysis.sourceBubbleAmount)} />
        ) : null}
        <div className="mt-3 rounded-xl bg-[var(--surface-2)] p-3 leading-6 text-[var(--muted)]">
          فرمول: (قیمت بازار − ارزش تئوریک) ÷ ارزش تئوریک × ۱۰۰. مقدار <span className="numeric">change_pct</span> سری حباب منبع، درصد حباب این برنامه نیست.
        </div>
      </div>
    </details>
  );
}

function Row({ label, value, ltr = true }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] py-2 last:border-b-0">
      <span className="text-[var(--muted)]">{label}</span>
      <span className={ltr ? "numeric font-semibold" : "font-semibold"}>{value}</span>
    </div>
  );
}
