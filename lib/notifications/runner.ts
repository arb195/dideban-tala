import { getMarketSnapshot } from "@/lib/market/provider";
import type { MarketSnapshot } from "@/lib/market/types";
import { sendBotMessage, type ChannelResult } from "@/lib/notifications/channels/bot";
import { sendWebPush } from "@/lib/notifications/channels/webpush";
import { getNotifyConfig } from "@/lib/notifications/config";
import { detectEvents, type NotifyEvent } from "@/lib/notifications/events";
import { buildMessage, type NotifyMessage } from "@/lib/notifications/messages";
import { getNotifyStore, type NotifyStore } from "@/lib/notifications/store";
import { mergeTelegramRecipients } from "@/lib/notifications/telegram";

export type NotifyJob = "check" | "daily" | "test";

async function deliver(message: NotifyMessage, store: NotifyStore): Promise<ChannelResult[]> {
  const config = getNotifyConfig();
  const telegramSubscribers = await store.listTelegramChatIds();
  const telegramChatIds = mergeTelegramRecipients(config.telegram.chatIds, telegramSubscribers);

  return Promise.all([
    sendWebPush(config.webPush, store, message),
    sendBotMessage(
      "telegram",
      { ...config.telegram, chatIds: telegramChatIds },
      message,
      config.siteUrl,
      {
        // When a user blocks/deletes the bot, do not keep retrying that dynamic subscriber forever.
        onPermanentFailure: (chatId) => store.removeTelegramChatId(chatId)
      }
    ),
    sendBotMessage("bale", config.bale, message, config.siteUrl)
  ]);
}

/**
 * check: alerts on bubble-sign / signal changes (and sends the daily report once its hour has passed)
 * daily: sends today's price report now if it has not been sent yet (also runs the change checks)
 * test:  sends a test message to every configured/dynamically subscribed channel
 */
export async function runNotifyJob(job: NotifyJob, now = new Date()) {
  const config = getNotifyConfig();
  const store = getNotifyStore();
  const snapshot: MarketSnapshot = await getMarketSnapshot({ fresh: true });

  let events: NotifyEvent[];
  if (job === "test") {
    events = [{ type: "TEST" }];
  } else {
    const previous = await store.getState();
    const result = detectEvents(previous, snapshot, {
      now,
      deadband: config.bubbleDeadband,
      dailyHour: config.dailyHour,
      ignoreDailyHour: job === "daily"
    });
    // Save state first, so a slow or failing channel never causes duplicate alerts next run.
    await store.setState(result.next);
    events = result.events;
  }

  const deliveries = [];
  for (const event of events) {
    const message = buildMessage(event, snapshot, now);
    deliveries.push({
      event: event.type,
      title: message.title,
      channels: await deliver(message, store)
    });
  }

  return {
    job,
    checkedAt: now.toISOString(),
    dataGeneratedAt: snapshot.generatedAt,
    events: deliveries
  };
}
