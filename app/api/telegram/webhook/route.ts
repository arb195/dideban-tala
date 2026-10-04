import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getMarketSnapshot } from "@/lib/market/provider";
import { sendBotText } from "@/lib/notifications/channels/bot";
import { getNotifyConfig } from "@/lib/notifications/config";
import { buildMarketStatusText } from "@/lib/notifications/messages";
import { getNotifyStore } from "@/lib/notifications/store";
import { parseTelegramCommand } from "@/lib/notifications/telegram";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 20;

const TelegramUpdateSchema = z
  .object({
    update_id: z.number().optional(),
    message: z
      .object({
        text: z.string().max(4096).optional(),
        chat: z.object({
          id: z.number(),
          type: z.string().optional(),
          first_name: z.string().optional(),
          username: z.string().optional()
        })
      })
      .optional()
  })
  .passthrough();

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function reply(chatId: string, text: string) {
  const config = getNotifyConfig();
  const result = await sendBotText(
    "telegram",
    { token: config.telegram.token, apiBase: config.telegram.apiBase, chatIds: [chatId] },
    text
  );
  if (result.failed > 0) throw new Error(result.errors?.[0] ?? "TELEGRAM_SEND_FAILED");
}

const HELP_TEXT = [
  "🤖 دیدبان طلا",
  "",
  "با /start اعلان‌های تغییرات مهم بازار و گزارش روزانه را فعال کنید.",
  "با /price آخرین قیمت طلای ۱۸ عیار، دلار آزاد و حباب آبشده را ببینید.",
  "با /status وضعیت عضویت خود را ببینید.",
  "با /stop دریافت اعلان‌ها را متوقف کنید.",
  "",
  "این اطلاعات ابزار پایش بازار هستند و توصیه قطعی خرید یا فروش نیستند."
].join("\n");

export async function POST(request: Request) {
  const config = getNotifyConfig();
  if (!config.telegram.token) {
    return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN_NOT_CONFIGURED" }, { status: 503 });
  }
  if (!config.telegram.webhookSecret) {
    return NextResponse.json({ error: "TELEGRAM_WEBHOOK_SECRET_NOT_CONFIGURED" }, { status: 503 });
  }

  const receivedSecret = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!safeEqual(receivedSecret, config.telegram.webhookSecret)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const parsed = TelegramUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    // Telegram can send update types we do not use. A 200 avoids pointless retries for irrelevant payloads.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const message = parsed.data.message;
  if (!message?.text) return NextResponse.json({ ok: true, ignored: true });

  const chatId = String(message.chat.id);
  const command = parseTelegramCommand(message.text);

  try {
    if (message.chat.type && message.chat.type !== "private") {
      if (command === "start") {
        await reply(chatId, "برای عضویت در اعلان‌ها، ربات دیدبان طلا را در گفت‌وگوی خصوصی باز کنید و /start بزنید.");
      }
      return NextResponse.json({ ok: true, ignored: "NON_PRIVATE_CHAT" });
    }

    // Commands that do not require Redis are deliberately handled first.
    // /price uses the same validated server-side provider/cache as the dashboard.
    if (command === "price") {
      try {
        const snapshot = await getMarketSnapshot();
        await reply(chatId, buildMarketStatusText(snapshot));
        return NextResponse.json({ ok: true, action: "PRICE" });
      } catch (error) {
        console.error("Telegram /price market fetch failed", error);
        await reply(
          chatId,
          "⚠️ در حال حاضر دریافت آخرین قیمت بازار ممکن نیست. لطفاً چند دقیقه دیگر دوباره /price را بزنید."
        );
        return NextResponse.json({ ok: true, action: "PRICE_UNAVAILABLE" });
      }
    }

    if (command === "help") {
      await reply(chatId, HELP_TEXT);
      return NextResponse.json({ ok: true, action: "HELP" });
    }

    const store = getNotifyStore();

    if (command === "start") {
      await store.addTelegramChatId(chatId);
      await reply(
        chatId,
        [
          "✅ اعلان‌های دیدبان طلا فعال شد.",
          "",
          "از این پس تغییرات مهم حباب/وضعیت بازار و گزارش‌های زمان‌بندی‌شده را دریافت می‌کنید.",
          "برای آخرین قیمت بازار: /price",
          "برای بررسی وضعیت: /status",
          "برای توقف اعلان‌ها: /stop"
        ].join("\n")
      );
      return NextResponse.json({ ok: true, action: "SUBSCRIBED" });
    }

    if (command === "stop") {
      await store.removeTelegramChatId(chatId);
      await reply(chatId, "🔕 اعلان‌های دیدبان طلا غیرفعال شد.\n\nبرای فعال‌سازی مجدد /start را بزنید.");
      return NextResponse.json({ ok: true, action: "UNSUBSCRIBED" });
    }

    if (command === "status") {
      const subscribed = await store.hasTelegramChatId(chatId);
      await reply(
        chatId,
        subscribed
          ? "✅ اعلان‌های دیدبان طلا برای شما فعال است.\nبرای آخرین قیمت: /price\nبرای توقف: /stop"
          : "🔕 اعلان‌ها برای شما فعال نیست.\nبرای آخرین قیمت: /price\nبرای عضویت: /start"
      );
      return NextResponse.json({ ok: true, action: "STATUS", subscribed });
    }

    // Ignore ordinary user messages; this bot is notification-first, not a chat assistant.
    return NextResponse.json({ ok: true, ignored: true });
  } catch (error) {
    console.error("Telegram webhook failed", error);
    // Return 500 so Telegram retries transient Redis/Telegram failures instead of silently losing /start.
    return NextResponse.json(
      { error: "TELEGRAM_WEBHOOK_FAILED", message: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
