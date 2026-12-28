"use client";

/** The offline page is shown at the address that failed, so reloading retries that page. */
export function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--gold-fill)] px-5 text-sm font-bold text-[var(--on-gold)]"
    >
      تلاش دوباره
    </button>
  );
}
