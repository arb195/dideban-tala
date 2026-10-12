import { Database } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import { formatMarketTime } from "@/lib/formatters";
import type { MarketAsset } from "@/lib/market/types";

export function MarketOverview({
  transfer,
  wholesale,
  cash,
  mesghal
}: {
  transfer: MarketAsset | null;
  wholesale: MarketAsset | null;
  cash: MarketAsset | null;
  mesghal: MarketAsset | null;
}) {
  const rows = [
    { label: "آبشده معاملاتی", asset: transfer },
    { label: "آبشده عمده", asset: wholesale },
    { label: "آبشده نقدی", asset: cash },
    { label: "مثقال طلا", asset: mesghal }
  ];

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="melted-title">
      <div className="flex items-center gap-2">
        <Database className="size-4 text-[var(--gold)]" aria-hidden="true" />
        <h2 id="melted-title" className="text-sm font-bold">جزئیات آبشده و مثقال</h2>
      </div>
      <div className="mt-4 divide-y divide-[var(--border-soft)]">
        {rows.map(({ label, asset }) => (
          <div key={label} className="grid grid-cols-[1fr_auto] gap-3 py-3 text-xs sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div>
              <p className="font-semibold">{label}</p>
              <p className="mt-1 text-[11.5px] text-[var(--muted)] sm:hidden">
                {formatMarketTime(asset?.timestampJalali, asset?.timestamp)}
              </p>
            </div>
            <Amount value={asset?.price} className="font-bold" />
            <span className="numeric hidden text-[11.5px] text-[var(--muted)] sm:inline">
              {formatMarketTime(asset?.timestampJalali, asset?.timestamp)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
