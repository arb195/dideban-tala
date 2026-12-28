"use client";

import { Download } from "lucide-react";
import { useInstall } from "@/hooks/useInstall";

/** Always reachable at the foot of the page, also after the pop-up suggestion was closed. */
export function InstallButton() {
  const { mode, install } = useInstall();
  if (!mode) return null;
  return (
    <aside className="install-row" aria-label="نصب دیدبان">
      <span>
        <strong>دیدبان را روی دستگاهتان نصب کنید</strong>
        {mode === "ios"
          ? "در Safari دکمه اشتراک‌گذاری را بزنید و «Add to Home Screen» را انتخاب کنید."
          : "با یک لمس باز می‌شود و بدون اینترنت هم آخرین قیمت‌ها را نشان می‌دهد."}
      </span>
      {mode === "prompt" ? (
        <button type="button" onClick={() => void install()}>
          <Download size={18} aria-hidden="true" />
          نصب
        </button>
      ) : null}
    </aside>
  );
}
