import { CircleHelp } from "lucide-react";

/** Inline explanation for market jargon; works on hover and keyboard focus. */
export function Hint({ text, label = "توضیح" }: { text: string; label?: string }) {
  return (
    <span className="hint" tabIndex={0} role="note" aria-label={`${label}: ${text}`}>
      <CircleHelp className="size-3.5" aria-hidden="true" />
      <span className="hint-bubble" aria-hidden="true">{text}</span>
    </span>
  );
}
