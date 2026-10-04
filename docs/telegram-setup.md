# راه‌اندازی Telegram Bot در Production

این نسخه از دیدبان طلا subscriberهای Telegram را خودکار مدیریت می‌کند: هر کاربر در گفت‌وگوی خصوصی Bot دستور `/start` را بزند در Redis عضو می‌شود و `/stop` او را حذف می‌کند.

## 1) ساخت Bot

در `@BotFather`:

```text
/newbot
```

توکن خروجی را محرمانه نگه دارید و در Vercel قرار دهید:

```env
TELEGRAM_BOT_TOKEN=...
```

## 2) ساخت Webhook Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

خروجی را در Vercel بگذارید:

```env
TELEGRAM_WEBHOOK_SECRET=...
```

Secret را داخل Git یا فایل‌های public قرار ندهید.

## 3) Redis / Upstash

روی Vercel یک Upstash Redis/Vercel KV به پروژه متصل کنید. پروژه یکی از این دو جفت ENV را می‌پذیرد:

```env
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
```

یا:

```env
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

subscriberهای Bot در Redis Set زیر نگهداری می‌شوند:

```text
didban:telegram:subscribers
```

## 4) ENVهای پیشنهادی Production

```env
NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN.vercel.app
CRON_SECRET=...

TELEGRAM_BOT_TOKEN=...
TELEGRAM_WEBHOOK_SECRET=...

KV_REST_API_URL=...
KV_REST_API_TOKEN=...
```

`TELEGRAM_CHAT_IDS` اختیاری است و فقط برای گیرنده‌های ثابت مثل ادمین یا Channel لازم است. کاربران عادی با `/start` خودکار ثبت می‌شوند.

بعد از تغییر ENVها، Redeploy کنید.

## 5) ثبت Webhook

پس از Deploy:

```powershell
curl.exe -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" `
  -d "url=https://YOUR-DOMAIN.vercel.app/api/telegram/webhook" `
  -d "secret_token=YOUR_TELEGRAM_WEBHOOK_SECRET"
```

پاسخ موفق معمولاً شامل این موارد است:

```json
{
  "ok": true,
  "result": true
}
```

وضعیت Webhook:

```powershell
curl.exe "https://api.telegram.org/botYOUR_BOT_TOKEN/getWebhookInfo"
```

`url` باید روی endpoint پروژه باشد و `last_error_message` نباید خطای فعال داشته باشد.

## 6) منوی Commandهای Bot (اختیاری اما توصیه‌شده)

```powershell
curl.exe -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setMyCommands" `
  -H "Content-Type: application/json" `
  -d '{"commands":[{"command":"start","description":"فعال‌سازی اعلان‌ها"},{"command":"price","description":"آخرین قیمت طلا، دلار و حباب"},{"command":"status","description":"وضعیت عضویت"},{"command":"stop","description":"غیرفعال‌سازی اعلان‌ها"},{"command":"help","description":"راهنما"}]}'
```

یا همین commandها را از BotFather تنظیم کنید.

## 7) تست عضویت

در private chat Bot:

```text
/start
```

باید پیام فعال‌شدن اعلان را دریافت کنید.

سپس:

```text
/status
```

باید وضعیت فعال نشان داده شود. برای تست قیمت لحظه‌ای:

```text
/price
```

Bot باید آخرین قیمت طلای ۱۸ عیار، دلار آزاد، مبلغ/درصد حباب آبشده و زمان بروزرسانی را ارسال کند. این دستور برای دریافت داده به عضویت اجباری نیاز ندارد و از همان provider سمت سرور با cache بازار استفاده می‌کند.

## 8) تست ارسال واقعی از Vercel

```powershell
curl.exe -H "Authorization: Bearer YOUR_CRON_SECRET" "https://YOUR-DOMAIN.vercel.app/api/notify/test"
```

در JSON خروجی، channel با نام `telegram` باید `sent` بزرگ‌تر از صفر و در حالت سالم `failed: 0` داشته باشد.

## 9) تست لغو عضویت

در Bot:

```text
/stop
```

بعد `/status` باید عضویت غیرفعال را نشان دهد. با اجرای دوباره `/api/notify/test`، آن کاربر دیگر نباید پیام بگیرد؛ مگر اینکه Chat ID او عمداً در `TELEGRAM_CHAT_IDS` ثابت قرار داده شده باشد.

## 10) عیب‌یابی سریع

- `401` از `/api/telegram/webhook`: مقدار `TELEGRAM_WEBHOOK_SECRET` با secret ثبت‌شده در `setWebhook` یکسان نیست.
- `503 TELEGRAM_WEBHOOK_SECRET_NOT_CONFIGURED`: ENV اضافه نشده یا پس از اضافه‌کردن Redeploy نشده است.
- `STORE_UNAVAILABLE` یا خطای Redis: اتصال Upstash/KV یا ENVهای Redis مشکل دارد.
- `/start` هیچ پاسخی ندارد: `getWebhookInfo` را بررسی کنید و Vercel Logs را ببینید.
- Bot پیام خروجی نمی‌فرستد: `TELEGRAM_BOT_TOKEN` و نتیجه `/api/notify/test` را بررسی کنید.
- بعد از فعال‌شدن Webhook، از `getUpdates` برای خواندن updateها استفاده نکنید؛ Telegram این دو روش را هم‌زمان فعال نگه نمی‌دارد.
