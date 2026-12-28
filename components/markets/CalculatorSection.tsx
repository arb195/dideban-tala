import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { MarketConverter } from "@/components/converter/MarketConverter";
import type { ConversionId } from "@/lib/conversion/catalog";
import type { MarketSnapshot } from "@/lib/market/types";

/** The unit converter at the foot of an asset page, already set to that asset. */
export function CalculatorSection({
  snapshot,
  from,
  title,
  showInvoice = false
}: {
  snapshot: MarketSnapshot;
  from: ConversionId;
  title: string;
  showInvoice?: boolean;
}) {
  return (
    <section className="calculator-section" aria-labelledby="calculator-title">
      <div className="calculator-section-header">
        <h2 id="calculator-title">{title}</h2>
        <Link href={showInvoice ? "/convert?tab=buy" : `/convert?from=${from}`} className="section-link">
          {showInvoice ? "حساب فاکتور خرید طلا" : "ماشین‌حساب کامل"} <ArrowUpLeft size={14} />
        </Link>
      </div>
      <MarketConverter snapshot={snapshot} compact initialFrom={from} initialTo="IRT" />
    </section>
  );
}
