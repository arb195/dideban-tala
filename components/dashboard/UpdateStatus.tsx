import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function getFreshness(generatedAt: string, hasStaleData: boolean) {
  const time = new Date(generatedAt).getTime();
  if (!Number.isFinite(time)) return { label: "زمان نامعتبر", tone: "muted" as const };
  const minutes = Math.max(0, (Date.now() - time) / 60_000);
  if (minutes <= 45 && !hasStaleData) return { label: "داده به‌روز", tone: "good" as const };
  if (minutes <= 120) return { label: "داده با تأخیر", tone: "warn" as const };
  return { label: "داده قدیمی", tone: "bad" as const };
}

export function UpdateStatus({
  generatedAt,
  generatedAtJalali,
  hasStaleData
}: {
  generatedAt: string;
  generatedAtJalali: string;
  hasStaleData: boolean;
}) {
  const state = getFreshness(generatedAt, hasStaleData);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--muted)]">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="size-3.5" aria-hidden="true" />
        آخرین بروزرسانی:
        <span className="numeric text-[var(--text)]">{generatedAtJalali || "—"}</span>
      </span>
      <span
        className={cn(
          "inline-flex items-center gap-1.5",
          state.tone === "good" && "text-[var(--positive)]",
          state.tone === "warn" && "text-[var(--warning)]",
          state.tone === "bad" && "text-[var(--negative)]"
        )}
      >
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
        {state.label}
      </span>
    </div>
  );
}
