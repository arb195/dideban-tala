import type { NotifyMessage } from "@/lib/notifications/messages";

export type ChannelResult = {
  channel: string;
  sent: number;
  failed: number;
  skipped?: string;
  errors?: string[];
};

/**
 * Telegram and Bale share the same Bot API shape: POST {base}/bot{token}/sendMessage.
 * Plain text is used so the message renders the same on both.
 */
export async function sendBotMessage(
  channel: "telegram" | "bale",
  config: { token: string; chatIds: string[]; apiBase: string },
  message: NotifyMessage,
  siteUrl: string
): Promise<ChannelResult> {
  if (!config.token || config.chatIds.length === 0) {
    return { channel, sent: 0, failed: 0, skipped: "تنظیم نشده" };
  }

  const text = [message.title, "", message.body, siteUrl ? `\n${siteUrl}` : ""].join("\n").trim();
  const errors: string[] = [];
  let sent = 0;

  await Promise.all(
    config.chatIds.map(async (chatId) => {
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
        if (!response.ok || json?.ok === false)
          throw new Error(json?.description ?? `HTTP ${response.status}`);
        sent += 1;
      } catch (error) {
        errors.push(`${chatId}: ${error instanceof Error ? error.message : String(error)}`);
      }
    })
  );

  return { channel, sent, failed: errors.length, errors: errors.length ? errors : undefined };
}
