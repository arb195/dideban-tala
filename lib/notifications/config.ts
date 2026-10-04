function list(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function number(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** All notification settings come from environment variables (see .env.example). */
export function getNotifyConfig() {
  return {
    cronSecret: process.env.CRON_SECRET ?? "",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",
    telegram: {
      token: process.env.TELEGRAM_BOT_TOKEN ?? "",
      chatIds: list(process.env.TELEGRAM_CHAT_IDS),
      apiBase: process.env.TELEGRAM_API_BASE || "https://api.telegram.org",
      webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ?? ""
    },
    bale: {
      token: process.env.BALE_BOT_TOKEN ?? "",
      chatIds: list(process.env.BALE_CHAT_IDS),
      apiBase: process.env.BALE_API_BASE || "https://tapi.bale.ai"
    },
    webPush: {
      publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
      privateKey: process.env.VAPID_PRIVATE_KEY ?? "",
      subject: process.env.VAPID_SUBJECT || "mailto:admin@example.com"
    },
    redis: {
      url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "",
      token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ""
    },
    /** Bubble must move past ±deadband% before its sign is considered changed. */
    bubbleDeadband: Math.max(0, number(process.env.NOTIFY_BUBBLE_DEADBAND, 0.5)),
    /** Hour (Tehran time, 0-23) after which the daily price report is sent. */
    dailyHour: Math.min(23, Math.max(0, Math.floor(number(process.env.NOTIFY_DAILY_HOUR, 9))))
  };
}

export type NotifyConfig = ReturnType<typeof getNotifyConfig>;
