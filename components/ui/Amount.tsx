import { formatNumber, formatSignedNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/**
 * Renders a Toman amount as an LTR number followed by a smaller, muted unit.
 * Keeps the number and unit in the correct RTL reading order (عدد سپس «تومان»).
 */
export function Amount({
  value,
  signed = false,
  unit = "تومان",
  className,
  unitClassName
}: {
  value: number | null | undefined;
  signed?: boolean;
  unit?: string | null;
  className?: string;
  unitClassName?: string;
}) {
  const text = signed ? formatSignedNumber(value) : formatNumber(value);
  const missing = text === "—";

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 whitespace-nowrap", className)}>
      <span className="numeric">{text}</span>
      {!missing && unit ? (
        <span className={cn("text-[max(0.62em,10px)] font-medium text-[var(--muted)]", unitClassName)}>{unit}</span>
      ) : null}
    </span>
  );
}
