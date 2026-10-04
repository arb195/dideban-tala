import { getActionCopy } from "@/lib/analysis/action";
import {
  formatNumber,
  formatSignedNumber,
  formatSignedPercent,
  formatSignedToman,
  formatUsd
} from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
import type { NotifyEvent } from "@/lib/notifications/events";

export type NotifyMessage = {
  title: string;
  body: string;
  /** Used to group/replace notifications of the same kind on the device. */
  tag: string;
};

const ACTION_DOT = { BUY: "🟢", SELL: "🔴", HOLD: "🟠" } as const;

function toman(value: number | null | undefined) {
  const text = formatNumber(value);
  return text === "—" ? text : `${text} تومان`;
}

function priceLine(label: string, asset: MarketAsset | null) {
  if (!asset || asset.price === null) return `${label}: —`;
  return `${label}: ${toman(asset.price)} (${formatSignedPercent(asset.changePercent)})`;
}

function jalaliToday(now: Date) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(now);
}

/**
 * Compact on-demand market snapshot used by the Telegram /price command.
 * Values come from the same validated/cached server-side market provider as the dashboard.
 */
export function buildMarketStatusText(snapshot: MarketSnapshot) {
  const bubble = snapshot.bubbleAnalysis;
  const bubbleAmount = formatSignedToman(bubble?.amount);
  const bubblePercent = formatSignedPercent(bubble?.percent);
  const updatedAt = snapshot.generatedAtJalali || "—";

  return [
    "📊 آخرین وضعیت بازار — دیدبان طلا",
    "",
    `🥇 ${priceLine("طلای ۱۸ عیار", snapshot.gold18)}`,
    `💵 ${priceLine("دلار آزاد", snapshot.usd)}`,
    `🫧 حباب آبشده: ${bubbleAmount} (${bubblePercent})`,
    "",
    `🕒 آخرین بروزرسانی: ${updatedAt}`,
    snapshot.health.hasStaleData ? "⚠️ بخشی از داده‌های بازار با تأخیر بروزرسانی شده‌اند." : null,
    "",
    "اطلاعات صرفاً برای بررسی بازار است و توصیه قطعی معاملاتی نیست."
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export function buildMessage(
  event: NotifyEvent,
  snapshot: MarketSnapshot,
  now = new Date()
): NotifyMessage {
  const bubble = snapshot.bubbleAnalysis;
  const opportunity = snapshot.opportunity;

  switch (event.type) {
    case "BUBBLE_SIGN": {
      const negative = event.sign === "NEGATIVE";
      return {
        tag: "bubble",
        title: negative ? "🟢 حباب آبشده منفی شد" : "🔴 حباب آبشده مثبت شد",
        body: [
          `حباب: ${formatSignedPercent(bubble?.percent)} (${formatSignedNumber(bubble?.amount)} تومان)`,
          `قیمت آبشده: ${toman(bubble?.marketPrice)}`,
          `ارزش تئوریک: ${toman(bubble?.theoreticalPrice)}`,
          negative
            ? "قیمت بازار پایین‌تر از ارزش تئوریک است."
            : "قیمت بازار بالاتر از ارزش تئوریک است."
        ].join("\n")
      };
    }
    case "SIGNAL": {
      const copy = getActionCopy(event.signal);
      const score = opportunity?.score;
      return {
        tag: "signal",
        title: `${ACTION_DOT[event.action]} ${copy.title}`,
        body: [
          `${copy.tag} · امتیاز فرصت ${score === null || score === undefined ? "—" : Math.round(score)} از 100 · اطمینان ${Math.round(opportunity?.confidence ?? 0)}٪`,
          copy.description,
          priceLine("طلای ۱۸ عیار", snapshot.gold18)
        ].join("\n")
      };
    }
    case "DAILY": {
      const action = opportunity ? getActionCopy(opportunity.signal) : null;
      return {
        tag: "daily",
        title: `📊 قیمت امروز — ${jalaliToday(now)}`,
        body: [
          priceLine("طلای ۱۸ عیار", snapshot.gold18),
          priceLine("دلار آزاد", snapshot.usd),
          `اونس جهانی: ${formatUsd(snapshot.ounce?.price)}`,
          action ? `پیشنهاد فعلی: ${ACTION_DOT[action.action]} ${action.title}` : null
        ]
          .filter(Boolean)
          .join("\n")
      };
    }
    case "TEST":
      return {
        tag: "test",
        title: "🔔 تست نوتیفیکیشن دیدبان طلا",
        body: `اتصال برقرار است.\n${priceLine("طلای ۱۸ عیار", snapshot.gold18)}`
      };
  }
}
