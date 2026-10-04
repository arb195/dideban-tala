"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function OfflineIndicator() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 px-4 py-3 text-sm"
    >
      <WifiOff className="mt-0.5 size-4 shrink-0 text-[var(--warning)]" aria-hidden="true" />
      <div>
        <strong className="font-semibold">حالت آفلاین</strong>
        <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
          این اطلاعات آخرین داده ذخیره‌شده هستند. زمان بروزرسانی را بررسی کنید.
        </p>
      </div>
    </div>
  );
}
