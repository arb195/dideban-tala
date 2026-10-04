import type { NotifyMessage } from "@/lib/notifications/messages";

export type ChannelResult = {
  channel: string;
  sent: number;
  failed: number;
  skipped?: string;
  errors?: string[];
};

export type BotChannelConfig = {
  token: string;
  chatIds: string[];
  apiBase: string;
};

type SendBotOptions = {
  /** Called for recipients Telegram reports as permanently unreachable (blocked/deactivated/not found). */
  onPermanentFailure?: (chatId: string) => Promise<void>;
  /** Limits concurrent outbound requests so a larger subscriber list does not fan out all at once. */
  batchSize?: number;
};

function chunks<T>(items: T[], size: number) {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

function permanentTelegramFailure(status: number, description: string | undefined) {
  if (status === 403) return true;
  if (status !== 400) return false;
  return /chat not found|bot was blocked|user is deactivated/i.test(description ?? "");
}

/** Sends arbitrary plain text through Telegram/Bale Bot API. */
export async function sendBotText(
  channel: "telegram" | "bale",
  config: BotChannelConfig,
  text: string,
  options: SendBotOptions = {}
): Promise<ChannelResult> {
  if (!config.token) {
    return { channel, sent: 0, failed: 0, skipped: "توکن تنظیم نشده" };
  }

  const recipients = [...new Set(config.chatIds.map((id) => id.trim()).filter(Boolean))];
  if (recipients.length === 0) {
    return { channel, sent: 0, failed: 0, skipped: "هیچ گیرنده‌ای عضو نشده" };
  }

  const errors: string[] = [];
  let sent = 0;
  const batchSize = Math.min(50, Math.max(1, options.batchSize ?? 20));

  for (const batch of chunks(recipients, batchSize)) {
    await Promise.all(
      batch.map(async (chatId) => {
        try {
          const response = await fetch(`${config.apiBase}/bot${config.token}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
            cache: "no-store",
            signal: AbortSignal.timeout(15_000)
          });
          const json = (await response.json().catch(() => null)) as {
            ok?: boolean;
            description?: string;
          } | null;

          if (!response.ok || json?.ok === false) {
            if (
              channel === "telegram" &&
              options.onPermanentFailure &&
              permanentTelegramFailure(response.status, json?.description)
            ) {
              await options.onPermanentFailure(chatId).catch(() => undefined);
            }
            throw new Error(json?.description ?? `HTTP ${response.status}`);
          }
          sent += 1;
        } catch (error) {
          errors.push(`${chatId}: ${error instanceof Error ? error.message : String(error)}`);
        }
      })
    );
  }

  return { channel, sent, failed: errors.length, errors: errors.length ? errors : undefined };
}

/**
 * Telegram and Bale share the same Bot API shape: POST {base}/bot{token}/sendMessage.
 * Plain text is used so the message renders the same on both.
 */
export async function sendBotMessage(
  channel: "telegram" | "bale",
  config: BotChannelConfig,
  message: NotifyMessage,
  siteUrl: string,
  options: SendBotOptions = {}
): Promise<ChannelResult> {
  const text = [message.title, "", message.body, siteUrl ? `\n${siteUrl}` : ""].join("\n").trim();
  return sendBotText(channel, config, text, options);
}
