import { CheckCircle2, Circle, TriangleAlert } from "lucide-react";

export function SignalReasons({ reasons, warnings }: { reasons: string[]; warnings: string[] }) {
  return (
    <div className="mt-5 grid gap-4 border-t border-[var(--border-soft)] pt-4 md:grid-cols-2">
      <div>
        <h3 className="text-xs font-bold">چرا این امتیاز؟</h3>
        <ul className="mt-3 space-y-2.5">
          {reasons.slice(0, 4).map((reason, index) => (
            <li key={`${reason}-${index}`} className="flex items-start gap-2 text-[12.5px] leading-6 text-[var(--muted)]">
              {index < 2 ? (
                <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
              ) : (
                <Circle className="mt-1 size-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              )}
              <span>{reason}</span>
            </li>
          ))}
          {reasons.length === 0 ? <li className="text-[12.5px] text-[var(--muted)]">دلیل قابل اتکایی موجود نیست.</li> : null}
        </ul>
      </div>

      {warnings.length > 0 ? (
        <div>
          <h3 className="text-xs font-bold">هشدارهای تحلیل</h3>
          <ul className="mt-3 space-y-2.5">
            {warnings.slice(0, 4).map((warning, index) => (
              <li key={`${warning}-${index}`} className="flex items-start gap-2 text-[12.5px] leading-6 text-[var(--muted)]">
                <TriangleAlert className="mt-1 size-3.5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
