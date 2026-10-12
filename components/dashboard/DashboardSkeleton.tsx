function Block({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

/** Mirrors the live dashboard layout so content lands where the eye already is. */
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
      <div className="mt-8 flex items-center gap-3"><Block className="size-11 !rounded-xl" /><Block className="h-6 w-44 !rounded-md" /></div>
      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <Block className="h-72 lg:col-span-8" />
        <Block className="h-72 lg:col-span-4" />
        <Block className="h-44 lg:col-span-5" />
        <Block className="h-44 lg:col-span-7" />
      </div>
      <p className="sr-only" role="status">در حال دریافت قیمت‌های بازار…</p>
    </main>
  );
}
