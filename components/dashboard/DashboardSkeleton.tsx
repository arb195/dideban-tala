function Block({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Block className="size-14" />
          <div className="space-y-2">
            <Block className="h-4 w-28" />
            <Block className="h-3 w-40" />
          </div>
        </div>
        <Block className="h-10 w-24" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <Block className="h-56 lg:col-span-12" />
        <Block className="h-64 lg:col-span-6" />
        <Block className="h-64 lg:col-span-3" />
        <Block className="h-64 lg:col-span-3" />
        <Block className="h-72 lg:col-span-5" />
        <Block className="h-72 lg:col-span-7" />
      </div>
    </main>
  );
}
