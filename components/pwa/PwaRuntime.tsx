"use client";

import { useEffect } from "react";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

const DEV_SW_URL = "/sw.js?mode=dev";

/**
 * Development: asset URLs are not content-hashed, so the caching worker would serve
 * stale CSS/JS. Remove any caching worker + caches, then register a push-only worker.
 */
async function setupDevServiceWorker() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  const stale = registrations.filter((registration) => {
    const script =
      registration.active?.scriptURL ??
      registration.installing?.scriptURL ??
      registration.waiting?.scriptURL ??
      "";
    return !script.includes("mode=dev");
  });
  const cacheKeys = "caches" in window ? await caches.keys() : [];

  if (stale.length > 0 || cacheKeys.length > 0) {
    await Promise.all(stale.map((registration) => registration.unregister()));
    await Promise.all(cacheKeys.map((key) => caches.delete(key)));
    if (stale.length > 0 && !sessionStorage.getItem("didban-sw-cleared")) {
      sessionStorage.setItem("didban-sw-cleared", "1");
      window.location.reload();
      return;
    }
  }

  await navigator.serviceWorker.register(DEV_SW_URL, { scope: "/" });
}

export function PwaRuntime() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      const task =
        process.env.NODE_ENV === "production"
          ? navigator.serviceWorker.register("/sw.js", { scope: "/" })
          : setupDevServiceWorker();
      task.catch((error) => console.error("Service worker setup failed", error));
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return <InstallPrompt />;
}
