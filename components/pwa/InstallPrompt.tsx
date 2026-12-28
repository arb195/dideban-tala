"use client";

import { Download, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

const DISMISS_KEY = "didban-install-dismissed-at";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

const subscribeNever = () => () => undefined;

function recentlyDismissed() {
  const lastDismissed = Number(localStorage.getItem(DISMISS_KEY) ?? "0");
  return lastDismissed > 0 && Date.now() - lastDismissed <= DISMISS_MS;
}

/** iOS never fires `beforeinstallprompt`, so Safari users get manual instructions instead. */
function needsIosHint() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !window.matchMedia("(display-mode: standalone)").matches &&
    !recentlyDismissed()
  );
}

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [closed, setClosed] = useState(false);
  const iosHint = useSyncExternalStore(subscribeNever, needsIosHint, () => false);
  const visible = !closed && (event !== null || iosHint);

  useEffect(() => {
    if (recentlyDismissed()) return;

    const onPrompt = (rawEvent: Event) => {
      rawEvent.preventDefault();
      setEvent(rawEvent as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setClosed(true);
  };

  const install = async () => {
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === "accepted") setClosed(true);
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
            {!event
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
