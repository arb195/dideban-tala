import type { MarketSignal } from "@/lib/analysis/types";

export type MarketAction = "BUY" | "SELL" | "HOLD";

export type ActionCopy = {
  action: MarketAction;
  title: string;
  tag: string;
  description: string;
};

export function signalToAction(signal: MarketSignal): MarketAction {
  if (signal === "STRONG_BUY" || signal === "BUY") return "BUY";
  if (signal === "SELL" || signal === "STRONG_SELL") return "SELL";
  return "HOLD";
}

const COPY: Record<MarketSignal, Omit<ActionCopy, "action">> = {
  STRONG_BUY: {
    title: "الان زمان خرید است",
    tag: "سیگنال خرید قوی",
    description: "قیمت بازار به‌طور محسوسی پایین‌تر از ارزش تئوریک است و حرکت روزانه بازار هم همراه است."
  },
  BUY: {
    title: "الان زمان خرید است",
    tag: "سیگنال خرید",
    description: "قیمت بازار پایین‌تر از ارزش تئوریک است؛ شرایط برای خرید نسبتاً مناسب ارزیابی می‌شود."
  },
  NEUTRAL: {
    title: "فعلاً کاری نکنید",
    tag: "بازار متعادل",
    description: "قیمت نزدیک ارزش تئوریک است و مزیت روشنی برای خرید یا فروش دیده نمی‌شود."
  },
  SELL: {
    title: "الان زمان فروش است",
    tag: "سیگنال فروش",
    description: "قیمت بازار بالاتر از ارزش تئوریک است؛ خرید در این قیمت ریسک دارد و فروش منطقی‌تر است."
  },
  STRONG_SELL: {
    title: "الان زمان فروش است",
    tag: "سیگنال فروش قوی",
    description: "حباب قیمت بالاست و خرید در این محدوده ریسک بالایی دارد."
  },
  WAIT: {
    title: "فعلاً کاری نکنید",
    tag: "داده مطمئن نیست",
    description: "کیفیت یا تازگی داده برای تصمیم کافی نیست؛ تا بروزرسانی بعدی صبر کنید."
  },
  DATA_UNAVAILABLE: {
    title: "فعلاً کاری نکنید",
    tag: "داده ناقص",
    description: "داده کافی برای تحلیل در دسترس نیست؛ تا بروزرسانی بعدی تصمیمی نگیرید."
  }
};

export function getActionCopy(signal: MarketSignal): ActionCopy {
  return { action: signalToAction(signal), ...COPY[signal] };
}

/** Score thresholds that separate the three action zones (see classifySignal). */
export const ACTION_ZONES = { SELL_MAX: 45, BUY_MIN: 65 } as const;
