import { Amount } from "@/components/ui/Amount";

export function DailyRange({
  price,
  low,
  high,
  title = "جایگاه قیمت در دامنه روز",
  unit,
  decimals
}: {
  price: number | null;
  low: number | null;
  high: number | null;
  title?: string;
  unit?: string;
  decimals?: number;
}) {
  const available =
    price !== null &&
    low !== null &&
    high !== null &&
    Number.isFinite(price) &&
    Number.isFinite(low) &&
    Number.isFinite(high) &&
    low > 0 && high >= low && price >= low && price <= high;

  const position = available
    ? high === low
      ? 50
      : ((price - low) / (high - low)) * 100
    : null;

  return (
    <section className="surface h-full p-4 sm:p-5" aria-labelledby="daily-range-title">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="daily-range-title" className="text-sm font-bold">{title}</h2>
          <p className="mt-1 text-[12.5px] text-[var(--muted)]">بر پایه کمینه، قیمت و بیشینه آخرین روز گزارش‌شده</p>
        </div>
        <span className="shrink-0 text-left">
          <span className="numeric block text-lg font-black text-[var(--gold-soft)]">{position === null ? "—" : `${Math.round(position)}٪`}</span>
          <span className="block text-[11.5px] text-[var(--muted)]">{position === null ? "داده ناکافی" : position >= 75 ? "نزدیک سقف روز" : position <= 25 ? "نزدیک کف روز" : "میانه دامنه"}</span>
        </span>
      </div>

      <div className="mt-5">
        <div className="relative h-2 rounded-full bg-[var(--surface-3)]" aria-hidden="true">
          {position !== null ? (
            <>
              <span
                className="bar-grow absolute inset-y-0 rounded-full bg-[linear-gradient(to_left,color-mix(in_srgb,var(--gold)_25%,transparent),var(--gold))]"
                style={{ insetInlineStart: 0, width: `${Math.max(position, 2)}%` }}
              />
              <span
                className="marker-pop marker-glide absolute top-1/2 -mt-[9px] size-[18px] rounded-full border-[3px] border-[var(--surface)] bg-[var(--gold)] shadow-[0_2px_6px_rgba(0,0,0,.35)]"
                style={{ insetInlineStart: `calc(${position}% - 9px)` }}
              />
            </>
          ) : null}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[12.5px] text-[var(--muted)]">
          <div>
            <span className="block">کمینه</span>
            <Amount value={low} unit={unit} decimals={decimals} className="mt-1 flex flex-wrap gap-y-0 text-[var(--text)]" />
          </div>
          <div className="text-center">
            <span className="block">فعلی</span>
            <Amount value={price} unit={unit} decimals={decimals} className="mt-1 flex flex-wrap justify-center gap-y-0 font-semibold text-[var(--gold-soft)]" />
          </div>
          <div className="text-left">
            <span className="block">بیشینه</span>
            <Amount value={high} unit={unit} decimals={decimals} className="mt-1 flex flex-wrap justify-end gap-y-0 text-[var(--text)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
