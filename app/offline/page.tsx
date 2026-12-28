import { WifiOff } from "lucide-react";
import { Logo } from "@/components/branding/Logo";
import { RetryButton } from "@/components/pwa/RetryButton";

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col items-center justify-center px-5 py-12 text-center">
      <Logo compact />
      <div className="surface mt-8 w-full p-6 sm:p-8">
        <WifiOff className="mx-auto size-8 text-[var(--gold)]" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold">این صفحه آفلاین ذخیره نشده</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          اینترنت وصل نیست. صفحه‌های اصلی بدون اینترنت هم باز می‌شوند و آخرین قیمت ذخیره‌شده را نشان می‌دهند. برای دیدن این صفحه به اینترنت وصل شوید و دوباره تلاش کنید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <RetryButton />
          {/* A full page load, because in-app navigation needs the network. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-5 text-sm font-semibold"
          >
            همه قیمت‌ها
          </a>
        </div>
      </div>
    </main>
  );
}
