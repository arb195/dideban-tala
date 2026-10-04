import { clamp } from "@/lib/utils";
import { formatToman } from "@/lib/formatters";

export function DailyRange({
  price,
  low,
  high
}: {
  price: number | null;
  low: number | null;
  high: number | null;
}) {
  const available =
    price !== null &&
    low !== null &&
    high !== null &&
    Number.isFinite(price) &&
    Number.isFinite(low) &&
    Number.isFinite(high);

  const position = available
    ? high === low
      ? 50
      : clamp(((price - low) / (high - low)) * 100, 0, 100)
    : null;

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="daily-range-title">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="daily-range-title" className="text-sm font-bold">جایگاه قیمت در بازه امروز</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">بر پایه کمینه، قیمت فعلی و بیشینه همان روز</p>
        </div>
        <span className="numeric text-xs font-bold text-[var(--gold-soft)]">
          {position === null ? "—" : `${Math.round(position)}٪`}
        </span>
      </div>

      <div className="mt-5">
        <div className="relative h-2 rounded-full bg-[var(--surface-3)]" aria-hidden="true">
          {position !== null ? (
            <span
              className="absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 border-[#0d0f10] bg-[var(--gold)] shadow-sm"
              style={{ insetInlineStart: `calc(${position}% - 7px)` }}
            />
          ) : null}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] text-[var(--muted)]">
          <div>
            <span className="block">کمینه</span>
            <span className="numeric mt-1 block text-[var(--text)]">{formatToman(low)}</span>
          </div>
          <div className="text-center">
            <span className="block">فعلی</span>
            <span className="numeric mt-1 block font-semibold text-[var(--gold-soft)]">{formatToman(price)}</span>
          </div>
          <div className="text-left">
            <span className="block">بیشینه</span>
            <span className="numeric mt-1 block text-[var(--text)]">{formatToman(high)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
