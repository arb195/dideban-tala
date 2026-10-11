"use client";

import { useEffect, useRef } from "react";
import { Check, ChevronDown, Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

const OPTIONS = [
  { value: "system", title: "خودکار", description: "مطابق تنظیمات دستگاه", Icon: Laptop },
  { value: "light", title: "حالت روز", description: "ظاهر روشن", Icon: Sun },
  { value: "dark", title: "حالت شب", description: "ظاهر تیره", Icon: Moon }
] as const;

export function ThemeSwitch() {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const { preference, resolved, chooseTheme } = useTheme();

  useEffect(() => {
    const onOutsideClick = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        menuRef.current.open = false;
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menuRef.current?.open) {
        menuRef.current.open = false;
        menuRef.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", onOutsideClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const ActiveIcon = preference === "system" ? Laptop : resolved === "light" ? Sun : Moon;
  const activeLabel = preference === "system" ? "خودکار" : resolved === "light" ? "روز" : "شب";

  return (
    <details className="theme-selector" ref={menuRef}>
      <summary
        className="market-action-button theme-trigger"
        aria-label={`تنظیم حالت نمایش، حالت فعلی: ${activeLabel}`}
        title={`ظاهر سایت: ${activeLabel}`}
      >
        <ActiveIcon size={17} strokeWidth={1.9} aria-hidden="true" />
        {/* <span className="theme-trigger-label">{activeLabel}</span> */}
        <ChevronDown size={13} className="theme-chevron" aria-hidden="true" />
      </summary>
      <div className="theme-menu" role="group" aria-label="انتخاب حالت نمایش">
        <p className="theme-menu-heading">ظاهر سایت</p>
        {OPTIONS.map(({ value, title, description, Icon }) => (
          <button
            key={value}
            type="button"
            className={`theme-option${preference === value ? " theme-option-selected" : ""}`}
            onClick={() => {
              chooseTheme(value);
              if (menuRef.current) {
                menuRef.current.open = false;
                menuRef.current.querySelector("summary")?.focus();
              }
            }}
            aria-pressed={preference === value}
          >
            <span className="theme-option-icon"><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
            <span className="theme-option-copy"><strong>{title}</strong><small>{description}</small></span>
            {preference === value ? <Check size={16} className="theme-option-check" aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
    </details>
  );
}
