"use client";

import { Bell, BellOff, BellRing, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

type Status = "loading" | "unsupported" | "denied" | "off" | "on" | "busy";

function base64UrlToUint8Array(value: string) {
  const padded = (value + "=".repeat((4 - (value.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function isSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function isIosBrowserTab() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  return ios && !standalone;
}

function withTimeout<T>(promise: Promise<T>, ms: number, code: string) {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(code)), ms))
  ]);
}

function readyRegistration(timeoutMs = 10_000) {
  return withTimeout(navigator.serviceWorker.ready, timeoutMs, "SW_TIMEOUT");
}

const LABELS: Record<Status, string> = {
  loading: "اعلان‌ها",
  unsupported: "اعلان پشتیبانی نمی‌شود",
  denied: "اعلان مسدود است",
  off: "فعال‌سازی اعلان",
  on: "اعلان‌ها فعال",
  busy: "در حال انجام…"
};

export function NotificationButton() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isSupported()) {
        if (!cancelled) {
          setStatus("unsupported");
          if (isIosBrowserTab())
            setMessage("در آیفون ابتدا سایت را با «Add to Home Screen» نصب کنید.");
        }
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setStatus("denied");
        return;
      }
      try {
        const registration = await readyRegistration();
        const subscription = await registration.pushManager.getSubscription();
        if (!cancelled) setStatus(subscription ? "on" : "off");
      } catch {
        if (!cancelled) setStatus("off");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const enable = useCallback(async () => {
    setStatus("busy");
    setMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await readyRegistration();
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await withTimeout(
          registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: base64UrlToUint8Array(PUBLIC_KEY)
          }),
          20_000,
          "PUSH_TIMEOUT"
        ));
      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON())
      });
      if (!response.ok) {
        await subscription.unsubscribe().catch(() => undefined);
        throw new Error("SERVER");
      }
      setStatus("on");
      setMessage("اعلان‌ها فعال شد.");
    } catch (error) {
      console.error("Push subscribe failed", error);
      setStatus("off");
      const code = error instanceof Error ? error.message : "";
      setMessage(
        code === "SERVER"
          ? "ثبت در سرور ناموفق بود."
          : code === "PUSH_TIMEOUT"
            ? "سرویس Push مرورگر پاسخ نداد. در ایران معمولاً برای فعال‌سازی به VPN نیاز است."
            : "فعال‌سازی ناموفق بود. اگر در ایران هستید، سرویس Push مرورگر ممکن است به VPN نیاز داشته باشد."
      );
    }
  }, []);

  const disable = useCallback(async () => {
    setStatus("busy");
    setMessage(null);
    try {
      const registration = await readyRegistration();
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint })
        }).catch(() => undefined);
        await subscription.unsubscribe();
      }
      setStatus("off");
      setMessage("اعلان‌ها غیرفعال شد.");
    } catch (error) {
      console.error("Push unsubscribe failed", error);
      setStatus("on");
    }
  }, []);

  if (!PUBLIC_KEY) return null;

  const Icon =
    status === "busy" || status === "loading"
      ? LoaderCircle
      : status === "on"
        ? BellRing
        : status === "off"
          ? Bell
          : BellOff;
  const disabled =
    status === "busy" || status === "loading" || status === "unsupported" || status === "denied";
  const hint =
    status === "denied"
      ? "اجازه اعلان در تنظیمات مرورگر مسدود شده است."
      : status === "on"
        ? "برای غیرفعال‌سازی کلیک کنید."
        : undefined;

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        onClick={status === "on" ? disable : enable}
        disabled={disabled}
        title={hint}
        aria-pressed={status === "on"}
        className={cn(
          "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60",
          status === "on"
            ? "border-[var(--gold)]/40 bg-[var(--gold)]/10 text-[var(--gold-soft)] hover:bg-[var(--gold)]/15"
            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]"
        )}
      >
        <Icon
          className={cn("size-3.5", (status === "busy" || status === "loading") && "animate-spin")}
          aria-hidden="true"
        />
        {LABELS[status]}
      </button>
      {message ? (
        <p role="status" className="max-w-64 text-[10px] leading-5 text-[var(--muted)]">
          {message}
        </p>
      ) : null}
    </div>
  );
}
