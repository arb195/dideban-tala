"use client";

import { useSyncExternalStore } from "react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    /** Set by the inline script in app/layout.tsx. */
    didbanInstallEvent?: InstallEvent | null;
  }
}

/** "prompt": the browser can install now. "ios": only by hand, from the share menu. */
export type InstallMode = "prompt" | "ios" | null;

const CHANGE = "didban:install-change";

function subscribe(onChange: () => void) {
  const onInstalled = () => {
    window.didbanInstallEvent = null;
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("appinstalled", onInstalled);
  };
}

function isIos() {
  // iPadOS introduces itself as a Mac, but no Mac has a touch screen.
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  );
}

function currentMode(): InstallMode {
  if (window.matchMedia("(display-mode: standalone)").matches) return null;
  if (window.didbanInstallEvent) return "prompt";
  return isIos() ? "ios" : null;
}

async function install() {
  const event = window.didbanInstallEvent;
  if (!event) return false;
  await event.prompt();
  const { outcome } = await event.userChoice;
  // The browser accepts each event once and sends a new one if installing is still possible.
  window.didbanInstallEvent = null;
  window.dispatchEvent(new Event(CHANGE));
  return outcome === "accepted";
}

export function useInstall() {
  const mode = useSyncExternalStore<InstallMode>(subscribe, currentMode, () => null);
  return { mode, install };
}
