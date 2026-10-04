import { clamp } from "@/lib/utils";

export function calculateMomentum(
  gold18ChangePercent: number | null,
  usdChangePercent: number | null,
  ounceChangePercent: number | null
) {
  if (
    gold18ChangePercent === null ||
    usdChangePercent === null ||
    ounceChangePercent === null ||
    !Number.isFinite(gold18ChangePercent) ||
    !Number.isFinite(usdChangePercent) ||
    !Number.isFinite(ounceChangePercent)
  ) {
    return null;
  }

  return gold18ChangePercent * 0.5 + usdChangePercent * 0.3 + ounceChangePercent * 0.2;
}

export function calculateMomentumScore(momentumPercent: number | null) {
  if (momentumPercent === null || !Number.isFinite(momentumPercent)) return null;
  return clamp(50 + momentumPercent * 10, 0, 100);
}
