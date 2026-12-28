"use client";

import { useEffect, useState } from "react";

/** Current time, re-read on an interval and as soon as a hidden tab is shown again. */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const sync = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const timer = window.setInterval(sync, intervalMs);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [intervalMs]);

  return now;
}
