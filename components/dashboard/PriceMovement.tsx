import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import { formatSignedPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export function PriceMovement({
  change,
  percent,
  showAmount = true,
  unit,
  decimals
}: {
  change: number | null;
  percent: number | null;
  showAmount?: boolean;
  unit?: string;
  decimals?: number;
}) {
  const direction = percent === null ? "unknown" : percent > 0 ? "up" : percent < 0 ? "down" : "flat";
  const Icon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  const label = direction === "up" ? "افزایش" : direction === "down" ? "کاهش" : direction === "flat" ? "بدون تغییر" : "نامشخص";

  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold",
        direction === "up" && "text-[var(--positive)]",
        direction === "down" && "text-[var(--negative)]",
        (direction === "flat" || direction === "unknown") && "text-[var(--muted)]"
      )}
      aria-label={`تغییر روزانه: ${label}، ${formatSignedPercent(percent)}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span>{label}</span>
      <span className="numeric">{formatSignedPercent(percent)}</span>
      {showAmount ? <Amount value={change} signed unit={unit} decimals={decimals} className="text-[12.5px] opacity-80" unitClassName="text-current" /> : null}
    </div>
  );
}
