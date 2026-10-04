import { ShieldCheck } from "lucide-react";

export function ConfidenceIndicator({ confidence }: { confidence: number }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--muted)]" aria-label={`اطمینان داده ${Math.round(confidence)} درصد`}>
      <ShieldCheck className="size-4 text-[var(--gold)]" aria-hidden="true" />
      <span>اطمینان داده</span>
      <strong className="numeric text-[var(--text)]">{Math.round(confidence)}٪</strong>
    </div>
  );
}
