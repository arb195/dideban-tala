import { Activity } from "lucide-react";
import { dailyMarketReading } from "@/lib/analysis/market-insights";
import type { MarketAsset } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function DailyReading({ asset }: { asset: MarketAsset | null }) {
  const reading = dailyMarketReading(asset);
  return <section className="surface p-4 sm:p-5">
    <div className="flex items-center gap-2"><Activity className="size-4 text-[var(--gold)]" aria-hidden="true"/><h2 className="text-sm font-bold">تحلیل تغییرات روز</h2></div>
    <p className={cn("mt-5 text-xl font-black", reading.tone === "positive" && "text-[var(--positive)]", reading.tone === "negative" && "text-[var(--negative)]", reading.tone === "neutral" && "text-[var(--gold-soft)]")}>{reading.label}</p>
    <p className="mt-3 text-xs leading-7 text-[var(--muted)]">{reading.detail}</p>
  </section>;
}
