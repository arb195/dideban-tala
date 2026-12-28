"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, X } from "lucide-react";
import { useInstall } from "@/hooks/useInstall";

const DISMISS_KEY = "didban-install-dismissed-at";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

const subscribeNever = () => () => undefined;

function recentlyDismissed() {
  try {
    const last = Number(localStorage.getItem(DISMISS_KEY) ?? "0");
    return last > 0 && Date.now() - last <= DISMISS_MS;
  } catch {
    return false;
  }
}

/** One-time suggestion; after it is closed, InstallButton in the footer stays available. */
export function InstallPrompt() {
  const { mode, install } = useInstall();
  const [closed, setClosed] = useState(false);
  const dismissed = useSyncExternalStore(subscribeNever, recentlyDismissed, () => true);
  if (!mode || closed || dismissed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Private mode: it only stays closed for this visit.
    }
    setClosed(true);
  };

  return (
    <div className="install-card" role="region" aria-label="پیشنهاد نصب دیدبان">
      <button type="button" onClick={dismiss} aria-label="بستن پیشنهاد نصب" className="install-close">
        <X size={18} aria-hidden="true" />
      </button>
      <strong>نصب دیدبان طلا</strong>
      <p>
        {mode === "ios"
          ? "در Safari دکمه اشتراک‌گذاری را بزنید و «Add to Home Screen» را انتخاب کنید."
          : "قیمت‌ها را مثل یک برنامه باز کنید؛ بدون اینترنت هم آخرین قیمت‌ها را می‌بینید."}
      </p>
      {mode === "prompt" ? (
        <button
          type="button"
          className="install-action"
          onClick={async () => {
            if (!(await install())) dismiss();
          }}
        >
          <Download size={18} aria-hidden="true" />
          نصب برنامه
        </button>
      ) : null}
    </div>
  );
}
