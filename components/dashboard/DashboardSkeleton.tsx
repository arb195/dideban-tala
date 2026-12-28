function Block({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

/** Mirrors the wall of price tiles so content lands where the eye already is. */
export function DashboardSkeleton() {
  return (
    <main className="market-shell" aria-busy="true" aria-label="در حال دریافت قیمت‌های بازار">
      <div className="flex items-center justify-between pb-4">
        <div className="flex items-center gap-3">
          <Block className="size-14 !rounded-xl" />
          <div className="space-y-2">
            <Block className="h-4 w-28 !rounded-md" />
            <Block className="h-3 w-40 !rounded-md" />
          </div>
        </div>
        <div className="flex gap-2"><Block className="h-10 w-10 !rounded-xl" /><Block className="h-10 w-24 !rounded-xl" /></div>
      </div>
      <Block className="h-11 w-full !rounded-lg" />
      <Block className="mt-6 h-7 w-44 !rounded-md" />
      <div className="wall mt-4">
        {["gold", "usd", "eur", "emami", "ounce", "verdict", "melted", "calc"].map((area) => (
          <div key={area} style={{ gridArea: area }} className={area === "gold" ? "min-h-60" : undefined}>
            <Block className="h-full !rounded-[14px]" />
          </div>
        ))}
      </div>
      <p className="sr-only" role="status">در حال دریافت قیمت‌های بازار…</p>
    </main>
  );
}
