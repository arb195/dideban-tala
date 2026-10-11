"use client";

import { Download, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const DISMISS_KEY = "didban-install-dismissed-at";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  const isIos = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }, []);

  useEffect(() => {
    const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) ?? "0");
    const canShow = !lastDismissed || Date.now() - lastDismissed > DISMISS_MS;
    if (!canShow) return;

    const onPrompt = (rawEvent: Event) => {
      rawEvent.preventDefault();
      setEvent(rawEvent as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);

    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (isIos && !standalone) setVisible(true);

    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, [isIos]);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  const install = async () => {
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    else dismiss();
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl backdrop-blur-md sm:bottom-5">
      <button
        type="button"
        onClick={dismiss}
        aria-label="بستن پیشنهاد نصب"
        className="absolute left-3 top-3 grid size-8 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)] active:scale-95"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
      <div className="flex items-start gap-3 pl-8">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--gold)]/15 text-[var(--gold-soft)]">
          <Download className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-bold">نصب دیدبان طلا</p>
          <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
            {isIos && !event
              ? "در Safari از منوی اشتراک‌گذاری، «Add to Home Screen» را انتخاب کنید."
              : "برای دسترسی سریع‌تر، برنامه را روی دستگاه نصب کنید."}
          </p>
          {event ? (
            <button
              type="button"
              onClick={install}
              className="mt-3 min-h-10 rounded-xl bg-[var(--gold-fill)] px-4 text-xs font-bold text-[var(--on-gold)] transition hover:brightness-105 active:translate-y-px"
            >
              نصب برنامه
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
