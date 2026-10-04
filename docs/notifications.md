# سیستم اعلان (نوتیفیکیشن)

دیدبان طلا در این موارد پیام می‌فرستد:

| رویداد | چه زمانی |
| --- | --- |
| 🟢 / 🔴 حباب آبشده منفی یا مثبت شد | وقتی علامت حباب عوض شود. نوسان‌های کوچک دور صفر (کمتر از ±۰٫۵٪) نادیده گرفته می‌شوند |
| 🟢 / 🔴 / 🟠 سیگنال خرید، فروش یا «کاری نکنید» | وقتی پیشنهاد اصلی تغییر کند. تغییر قوی↔معمولی پیام نمی‌دهد و نبودِ داده هم پیام «کاری نکنید» نمی‌سازد |
| 📊 قیمت روزانه | هر روز یک بار بعد از ساعت ۹ تهران: طلای ۱۸ عیار، دلار، اونس و پیشنهاد فعلی |

اولین اجرای job فقط وضعیت فعلی را ذخیره می‌کند و پیام تغییر نمی‌فرستد (به‌جز گزارش روزانه).

## کانال‌ها

هر کانالی که متغیرهایش تنظیم شده باشد فعال است. بقیه خودکار نادیده گرفته می‌شوند.

### ۱) Web Push (نوتیف مرورگر و PWA)

1. کلیدها را بسازید: `npx web-push generate-vapid-keys`
2. `NEXT_PUBLIC_VAPID_PUBLIC_KEY` و `VAPID_PRIVATE_KEY` و `VAPID_SUBJECT` (مثلاً `mailto:you@example.com`) را تنظیم کنید.
3. دکمه «فعال‌سازی اعلان» در بالای سایت ظاهر می‌شود.

نکته‌ها:
- Chrome و Edge برای Push از سرویس گوگل (FCM) استفاده می‌کنند که ممکن است در بعضی شبکه‌ها نیازمند دسترسی بدون محدودیت باشد.
- در آیفون Web Push فقط وقتی کار می‌کند که سایت با «Add to Home Screen» نصب شده باشد (iOS 16.4+).
- در حالت `npm run dev`، Service Worker فقط برای Push ثبت می‌شود و چیزی کش نمی‌کند.

### ۲) ربات تلگرام — عضویت خودکار کاربران با `/start`

در نسخه فعلی لازم نیست Chat ID کاربران را دستی در ENV اضافه کنید. هر کاربر در گفت‌وگوی خصوصی ربات `/start` بزند، شناسه چت او داخل Upstash/Redis ذخیره می‌شود و از آن پس اعلان‌ها را دریافت می‌کند.

دستورهای ربات:

| دستور | رفتار |
| --- | --- |
| `/start` | عضویت در اعلان‌ها؛ idempotent و بدون ثبت تکراری |
| `/price` | نمایش آخرین قیمت طلای ۱۸ عیار، دلار آزاد و حباب آبشده |
| `/stop` یا `/unsubscribe` | لغو عضویت |
| `/status` | نمایش وضعیت عضویت |
| `/help` | راهنمای کوتاه |

`/price` از همان provider معتبر سمت سرور استفاده می‌کند و با cache تقریباً ۳۰ دقیقه‌ای بازار، بدون hardcode کردن قیمت‌ها پاسخ می‌دهد. این دستور برای نمایش قیمت به عضویت در اعلان‌ها وابسته نیست.

گروه‌ها و سوپرگروه‌ها به‌عنوان subscriber ثبت نمی‌شوند؛ عضویت باید در private chat انجام شود.

#### ساخت و تنظیم ربات

1. در Telegram به `@BotFather` بروید، `/newbot` را بزنید و توکن را در `TELEGRAM_BOT_TOKEN` بگذارید.
2. یک secret جدا برای Webhook بسازید و در `TELEGRAM_WEBHOOK_SECRET` بگذارید. مثال:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. روی Vercel حتماً Redis/Upstash وصل باشد؛ subscriberهای تلگرام در Redis Set با کلید `didban:telegram:subscribers` نگهداری می‌شوند.
4. بعد از اضافه‌کردن ENVها پروژه را Redeploy کنید.
5. Webhook را فقط یک‌بار ثبت کنید (مقادیر واقعی را جایگزین کنید):

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -d "url=https://<YOUR_DOMAIN>/api/telegram/webhook" \
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

PowerShell:

```powershell
curl.exe -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" `
  -d "url=https://<YOUR_DOMAIN>/api/telegram/webhook" `
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

وضعیت Webhook:

```bash
curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getWebhookInfo"
```

در خروجی باید `url` برابر `https://<YOUR_DOMAIN>/api/telegram/webhook` باشد و `last_error_message` خالی/ناموجود باشد.

> وقتی Webhook فعال است، `getUpdates` هم‌زمان قابل استفاده نیست. برای دریافت پیام‌های ورودی از Webhook استفاده می‌شود.

#### `TELEGRAM_CHAT_IDS` چه کاربردی دارد؟

این متغیر هنوز پشتیبانی می‌شود، اما فقط برای گیرنده‌های ثابت مثل ادمین یا یک Channel توصیه می‌شود. گیرنده‌های ثابت و کاربران `/start` با هم merge و dedupe می‌شوند:

```env
TELEGRAM_CHAT_IDS=123456789,@didban_channel
```

اگر کاربر ربات را Block کند یا Telegram آن chat را دائماً غیرقابل‌دسترسی گزارش کند، subscriber داینامیک از Redis پاک می‌شود تا در ارسال‌های بعدی بیهوده retry نشود.

### ۳) ربات بله

همان مراحل شناسه ثابت قبلی در پیام‌رسان بله با `@botfather`. آدرس گرفتن شناسه:
`https://tapi.bale.ai/bot<TOKEN>/getUpdates`. متغیرها `BALE_BOT_TOKEN` و `BALE_CHAT_IDS` هستند.

## Storage روی Vercel

Vercel filesystem دائمی نیست. برای وضعیت اعلان‌ها، Web Push subscriptions و Telegram subscribers باید Upstash Redis / Vercel KV وصل باشد.

کد هر دو نام‌گذاری را قبول می‌کند:

```env
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

یا:

```env
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

بعد از اضافه‌شدن ENVها حتماً Redeploy کنید.

## اجرای دوره‌ای

سه آدرس API وجود دارد. همه با `CRON_SECRET` محافظت می‌شوند، یا با هدر `Authorization: Bearer <CRON_SECRET>` یا با `?secret=<CRON_SECRET>`.

| آدرس | کار |
| --- | --- |
| `/api/notify/check` | بررسی تغییر حباب و سیگنال. اگر ساعتش رسیده باشد، گزارش روزانه را هم می‌فرستد |
| `/api/notify/daily` | گزارش امروز را می‌فرستد (اگر امروز فرستاده نشده باشد) و تغییرها را هم بررسی می‌کند |
| `/api/notify/test` | یک پیام تست به Web Push، همه subscriberهای تلگرام، گیرنده‌های ثابت تلگرام و بله می‌فرستد |

`check` را هر ۳۰ دقیقه صدا بزنید. منبع داده هم تقریباً هر ۳۰ دقیقه به‌روز می‌شود.

### روی Vercel

1. **دیتابیس:** در Vercel → Storage / Marketplace یک دیتابیس **Upstash for Redis** بسازید و به پروژه وصل کنید.
2. ENVهای `.env.example` را در Settings → Environment Variables وارد کنید و دوباره Deploy کنید.
3. **Webhook تلگرام:** طبق بخش بالا `setWebhook` را اجرا کنید.
4. **گزارش روزانه:** `vercel.json` یک Cron روزانه دارد (ساعت ۶ UTC، یعنی حدود ۹:۳۰ تهران).
5. **بررسی هر ۳۰ دقیقه:** اگر Cron پلن شما این cadence را پشتیبانی نمی‌کند، GitHub Actions یا cron-job.org را روی `/api/notify/check` تنظیم کنید.

## روی سرور معمولی / توسعه محلی

- اگر Redis تنظیم نشده باشد، وضعیت در فایل `.data/notify-store.json` ذخیره می‌شود.
- برای تست Webhook از اینترنت عمومی باید tunnel مثل Cloudflare Tunnel/ngrok داشته باشید؛ Telegram نمی‌تواند `localhost` را صدا بزند.
- بررسی دوره‌ای نمونه:

```cron
*/30 * * * * curl -fsS -H "Authorization: Bearer <CRON_SECRET>" http://localhost:3000/api/notify/check > /dev/null
```

## تست end-to-end

1. ربات را در private chat باز کنید و `/start` بزنید؛ باید پیام «اعلان‌ها فعال شد» بیاید. سپس `/price` را بزنید؛ باید قیمت طلای ۱۸ عیار، دلار آزاد، حباب آبشده و زمان بروزرسانی برگردد.
2. `/status` باید عضویت فعال را نشان دهد.
3. endpoint تست Production را اجرا کنید:

```bash
curl -H "Authorization: Bearer <CRON_SECRET>" "https://<YOUR_DOMAIN>/api/notify/test"
```

در Windows PowerShell:

```powershell
curl.exe -H "Authorization: Bearer <CRON_SECRET>" "https://<YOUR_DOMAIN>/api/notify/test"
```

در پاسخ، channel تلگرام باید `sent` بزرگ‌تر از صفر و `failed: 0` داشته باشد. همان پیام باید داخل Telegram هم برسد.

برای لغو، `/stop` بزنید و دوباره endpoint تست را اجرا کنید؛ کاربر لغوشده نباید پیام بگیرد (مگر اینکه همان ID عمداً داخل `TELEGRAM_CHAT_IDS` ثابت قرار داده شده باشد).

## ملاحظات مقیاس

ارسال Bot API در batchهای محدود انجام می‌شود تا همه درخواست‌ها یک‌باره fan-out نشوند. این معماری برای تعداد کم تا متوسط subscriber مناسب است. اگر subscriberها به چند هزار/ده‌ها هزار رسیدند، ارسال باید به queue/background worker با rate limiting و retry مستقل منتقل شود تا محدودیت زمان Vercel Function و rate limitهای Telegram مدیریت شوند.
