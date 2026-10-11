import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Logo } from "@/components/branding/Logo";

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col items-center justify-center px-5 py-12 text-center">
      <Logo compact />
      <div className="surface mt-8 w-full p-6 sm:p-8">
        <WifiOff className="mx-auto size-8 text-[var(--gold)]" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold">حالت آفلاین</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          اتصال اینترنت در دسترس نیست. اگر داده‌ای در حافظه مرورگر ذخیره شده باشد، صفحات بازار همان آخرین داده ذخیره‌شده را با برچسب آفلاین نمایش می‌دهد.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-5 text-sm font-semibold transition active:translate-y-px"
        >
          تلاش مجدد
        </Link>
      </div>
    </main>
  );
}
