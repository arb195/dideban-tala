"use client";

import { useEffect } from "react";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

/**
 * In development, asset URLs are not content-hashed, so a cache-first service
 * worker would keep serving stale CSS/JS. Remove any worker and its caches.
 */
async function disableServiceWorkerInDev() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  const cacheKeys = "caches" in window ? await caches.keys() : [];
  if (registrations.length === 0 && cacheKeys.length === 0) return;

  await Promise.all(registrations.map((registration) => registration.unregister()));
  await Promise.all(cacheKeys.map((key) => caches.delete(key)));

  // Reload once so the page is fetched without the old worker in control.
  if (!sessionStorage.getItem("didban-sw-cleared")) {
    sessionStorage.setItem("didban-sw-cleared", "1");
    window.location.reload();
  }
}

export function PwaRuntime() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      disableServiceWorkerInDev().catch((error) => {
        console.error("Service worker cleanup failed", error);
      });
      return;
    }

    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
        console.error("Service worker registration failed", error);
      });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return <InstallPrompt />;
}
