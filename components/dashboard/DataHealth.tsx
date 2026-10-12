import { ShieldCheck, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

function healthLabel(confidence: number) {
  if (confidence >= 90) return "عالی";
  if (confidence >= 75) return "قابل قبول";
  if (confidence >= 60) return "نیازمند بررسی";
  return "غیرقابل اتکا";
}

export function DataHealth({
  confidence,
  warnings,
  hasStaleData
}: {
  confidence: number;
  warnings: string[];
  hasStaleData: boolean;
}) {
  const label = healthLabel(confidence);

  return (
    <section className="surface p-4 sm:p-5" aria-labelledby="health-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-[var(--gold)]" aria-hidden="true" />
          <h2 id="health-title" className="text-sm font-bold">وضعیت داده</h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={cn(
              "font-bold",
              confidence >= 75 && "text-[var(--positive)]",
              confidence >= 60 && confidence < 75 && "text-[var(--warning)]",
              confidence < 60 && "text-[var(--negative)]"
            )}
          >
            {label}
          </span>
          <span className="numeric text-[var(--muted)]">{Math.round(confidence)}٪</span>
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]" aria-hidden="true">
        <div className="bar-grow h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.max(0, Math.min(100, confidence))}%` }} />
      </div>

      <p className="mt-3 text-[11.5px] leading-6 text-[var(--muted)]">
        {hasStaleData ? "برخی داده‌های دریافتی قدیمی علامت‌گذاری شده‌اند." : "ورودی‌های اصلی تحلیل از نظر تازگی بررسی شده‌اند."}
      </p>

      {warnings.length > 0 ? (
        <details className="group mt-3 border-t border-[var(--border-soft)] pt-3">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[12.5px] font-semibold text-[var(--warning)] hover:underline">
            مشاهده {warnings.length} هشدار داده
          </summary>
          <ul className="mt-3 space-y-2">
            {warnings.map((warning, index) => (
              <li key={`${warning}-${index}`} className="flex items-start gap-2 text-[11.5px] leading-6 text-[var(--muted)]">
                <TriangleAlert className="mt-1 size-3.5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
