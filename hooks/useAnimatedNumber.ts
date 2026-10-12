"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Layout effect on the client so a count-up starts before the first paint (no flash of the final value).
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const EASE_OUT_EXPO = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type ChangeDirection = "up" | "down" | null;

/**
 * Tweens a numeric value whenever it changes (e.g. after a market refresh), so
 * the eye can follow which way a price moved. With `countUpOnMount`, the first
 * render also counts up from ~92% of the value — reserved for hero figures.
 *
 * Returns the value to display plus the direction of the most recent change and
 * a key that changes on every update (use it to restart a CSS flash).
 */
export function useAnimatedNumber(
  value: number | null | undefined,
  { duration = 700, countUpOnMount = false, mountFrom }: { duration?: number; countUpOnMount?: boolean; mountFrom?: number } = {}
) {
  const target = typeof value === "number" && Number.isFinite(value) ? value : null;
  const [display, setDisplay] = useState<number | null>(target);
  const [change, setChange] = useState<{ direction: ChangeDirection; key: number }>({ direction: null, key: 0 });
  const previous = useRef<number | null>(null);
  const mounted = useRef(false);
  const frame = useRef<number | null>(null);

  useIsoLayoutEffect(() => {
    const from = previous.current;
    const isFirst = !mounted.current;
    mounted.current = true;
    previous.current = target;

    if (target === null) {
      setDisplay(null);
      return;
    }

    let start: number | null;
    if (isFirst) {
      start = countUpOnMount ? (mountFrom ?? target * 0.92) : null;
    } else if (from !== null && from !== target) {
      start = from;
      setChange((current) => ({ direction: target > from ? "up" : "down", key: current.key + 1 }));
    } else {
      start = null;
    }

    if (start === null || prefersReducedMotion()) {
      setDisplay(target);
      return;
    }

    const startedAt = performance.now();
    const origin = start;
    setDisplay(origin);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setDisplay(origin + (target - origin) * EASE_OUT_EXPO(progress));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);

    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [target, duration, countUpOnMount, mountFrom]);

  return { display, direction: change.direction, changeKey: change.key };
}
