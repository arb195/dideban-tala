import webpush from "web-push";
import type { NotifyConfig } from "@/lib/notifications/config";
import type { NotifyMessage } from "@/lib/notifications/messages";
import type { NotifyStore } from "@/lib/notifications/store";
import type { ChannelResult } from "@/lib/notifications/channels/bot";

export async function sendWebPush(
  config: NotifyConfig["webPush"],
  store: NotifyStore,
  message: NotifyMessage
): Promise<ChannelResult> {
  if (!config.publicKey || !config.privateKey) {
    return { channel: "webpush", sent: 0, failed: 0, skipped: "کلیدهای VAPID تنظیم نشده" };
  }

  const subscriptions = await store.listSubscriptions();
  if (subscriptions.length === 0)
    return { channel: "webpush", sent: 0, failed: 0, skipped: "هیچ مرورگری عضو نشده" };

  webpush.setVapidDetails(config.subject, config.publicKey, config.privateKey);
  const payload = JSON.stringify({
    title: message.title,
    body: message.body,
    tag: message.tag,
    url: "/gold"
  });
  const errors: string[] = [];
  let sent = 0;

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(subscription, payload, {
          TTL: 6 * 60 * 60,
          urgency: "high"
        });
        sent += 1;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        // 404/410: the browser unsubscribed or the subscription expired — clean it up.
        if (status === 404 || status === 410) {
          await store.removeSubscription(subscription.endpoint);
        } else {
          errors.push(error instanceof Error ? error.message : String(error));
        }
      }
    })
  );

  return {
    channel: "webpush",
    sent,
    failed: errors.length,
    errors: errors.length ? errors : undefined
  };
}
