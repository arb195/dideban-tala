"use client";

import { formatNumber, formatSignedNumber } from "@/lib/formatters";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import { cn } from "@/lib/utils";

/**
 * Renders a Toman amount as an LTR number followed by a smaller, muted unit.
 * Keeps the number and unit in the correct RTL reading order (عدد سپس «تومان»).
 *
 * When the value changes (market refresh) the number tweens to its new value
 * and briefly flashes green/red so the direction of the move is visible.
 * `countUp` additionally animates the very first render — use only for hero prices.
 */
export function Amount({
  value,
  signed = false,
  unit = "تومان",
  decimals = 0,
  className,
  unitClassName,
  countUp = false
}: {
  value: number | null | undefined;
  signed?: boolean;
  unit?: string | null;
  decimals?: number;
  className?: string;
  unitClassName?: string;
  countUp?: boolean;
}) {
  const { display, direction, changeKey } = useAnimatedNumber(value, { countUpOnMount: countUp });
  const text = signed ? formatSignedNumber(display, decimals) : formatNumber(display, decimals);
  const missing = text === "—";

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 whitespace-nowrap", className)}>
      <span
        key={changeKey}
        className={cn("numeric value-flash", direction === "up" && "value-flash-up", direction === "down" && "value-flash-down")}
      >
        {text}
      </span>
      {!missing && unit ? (
        <span className={cn("text-[max(0.62em,11px)] font-medium text-[var(--muted)]", unitClassName)}>{unit}</span>
      ) : null}
    </span>
  );
}
