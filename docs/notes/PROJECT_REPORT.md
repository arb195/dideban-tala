# گزارش تحویل پروژه دیدبان طلا

## 1) پیاده‌سازی انجام‌شده

- Next.js App Router + TypeScript + React
- UI فارسی RTL، mobile-first و dark-first
- استفاده از لوگوی تحویلی و تولید mark و آیکن‌های PWA از همان منبع
- Provider متمرکز server-side برای داده بازار
- Zod validation روی بخش مصرف‌شده از payload
- lookup بر اساس `symbol` و بدون وابستگی به index آرایه
- محاسبه حباب آبشده، مومنتوم، Opportunity Score و confidence
- Safety Gate برای stale/missing/low-confidence data
- TanStack Query، refresh دستی، skeleton، error/offline state
- PWA با manifest، service worker، install prompt و cache policy محافظه‌کارانه
- تست‌های Vitest برای توابع خالص مالی، lookup/fallback و helperهای Telegram
- Web Push و Bot notifications با Redis/file store
- Telegram Webhook با عضویت خودکار `/start`، لغو `/stop`، وضعیت `/status`، قیمت لحظه‌ای `/price` و امنیت secret-token
- merge و dedupe گیرنده‌های ثابت Telegram با subscriberهای Redis
- پاک‌سازی subscriberهای Telegram در خطاهای دائمی (block/deactivated/chat not found)
- مستندات مدل تحلیل، notification backend و معماری داده تاریخی

## 2) فایل‌ها و مسیرهای اصلی

```text
app/api/market/route.ts
app/api/telegram/webhook/route.ts
app/api/notify/{check,daily,test}/route.ts
app/manifest.ts
app/page.tsx
components/dashboard/
components/analysis/
components/pwa/
hooks/useMarketData.ts
lib/market/provider.ts
lib/market/schema.ts
lib/market/symbols.ts
lib/analysis/bubble.ts
lib/analysis/momentum.ts
lib/analysis/confidence.ts
lib/analysis/score.ts
lib/notifications/store.ts
lib/notifications/runner.ts
lib/notifications/telegram.ts
lib/notifications/channels/bot.ts
docs/analysis-model.md
docs/historical-data.md
tests/analysis.test.ts
public/sw.js
```

## 3) نمادهای بازار

نمادهای مرکزی در `lib/market/symbols.ts` قرار دارند، از جمله:

```text
GOLD_18K_IRR
GOLD_18K_740_IRR
GOLD_24K_IRR
USD_IRR_FREE
XAU_USD
GOLD_MESGHAL_IRR
GOLD_MELTED_TRANSFER
GOLD_MELTED_WHOLESALE
GOLD_FUTURES
GOLD_17
GOLD_17_TRANSFER
COIN_EMAMI_IRR
COIN_EMAMI_BUBBLE_IRR
COIN_BAHAR_BUBBLE_IRR
COIN_HALF_IRR
COIN_HALF_BUBBLE_IRR
COIN_QUARTER_IRR
COIN_QUARTER_BUBBLE_IRR
COIN_GRAMI_IRR
COIN_GRAMI_BUBBLE_IRR
```

## 4) فرمول دقیق حباب

```text
Theoretical Mesghal = (XAU/USD × USD/IRT) / 9.5742
Bubble Amount = Market Price - Theoretical Price
Bubble Percent = (Market Price - Theoretical Price) / Theoretical Price × 100
```

اگر `GOLD_17` معتبر، مثبت و fresh باشد، مرجع provider ترجیح داده می‌شود؛ محاسبه مستقل fallback و consistency check است. میانگین‌گیری انجام نمی‌شود.

## 5) فرمول دقیق Opportunity Score

```text
Bubble Score = clamp(50 - bubblePercent × 12.5, 0, 100)
Momentum = gold18.changePercent × 0.50
         + usd.changePercent × 0.30
         + ounce.changePercent × 0.20
Momentum Score = clamp(50 + Momentum × 10, 0, 100)
Opportunity Score = Bubble Score × 0.75 + Momentum Score × 0.25
```

## 6) قوانین confidence

شروع از 100:

```text
critical input stale:                -40
critical input missing:              -50
quality contains spike:              -20
quality contains ohlc_inconsistent:  -15
theoretical difference > 1%:         -10
theoretical difference > 2%:         -15 additional
timestamp skew > 45 minutes:         -15
```

- `confidence < 60` → `WAIT`
- missing required input → `DATA_UNAVAILABLE`
- chosen market source stale → `WAIT`

## 7) PWA

- Manifest: `app/manifest.ts`
- Service Worker: `public/sw.js`
- Static assets: Cache First
- Navigation: Network First
- `/api/market`: Network First با fallback به cache در خطای شبکه/HTTP
- offline banner و cached-data disclosure
- install prompt با `beforeinstallprompt` و راهنمای iOS
- iconهای 192، 512 و maskable از لوگوی ورودی

## 8) دستورات اجرا

```bash
npm install
npm run dev
npm run lint
npm run test
npm run typecheck
npm run build
npm start
```

## 9) نتیجه تست‌ها در محیط ساخت این خروجی

به‌دلیل عدم دسترسی DNS محیط اجرایی به registry npm، `npm install` و بنابراین Vitest/ESLint/Next build قابل اجرا نبودند.

با ابزارهای موجود این بررسی‌ها اجرا و موفق شدند:

- transpile/syntax check برای تمام فایل‌های `.ts` و `.tsx` با TypeScript API
- parse check برای `public/sw.js` و configهای `.mjs`
- اجرای مستقیم توابع خالص با `ts-node` برای theoretical mesghal، bubble amount/percent، bubble score، momentum، opportunity score، signal classification، confidence و formatterها

نتیجه اجرای تست مستقیم core: `core tests passed`.

برای بروزرسانی Telegram جدید، transpile/syntax check همه ۶۲ فایل TypeScript/TSX و smoke test مستقیم command parser و متن پاسخ `/price` اجرا شد و موفق بود: `Telegram /price smoke tests passed`. تلاش برای `npm ci --no-audit --no-fund --prefer-offline` نیز انجام شد اما registry npm در این محیط طی ۱۸۰ ثانیه timeout شد؛ بنابراین اجرای کامل Vitest/ESLint/Next build در این sandbox قابل تأیید نبود.

## 10) وضعیت `npm run build`

در این sandbox قابل تأیید نیست چون دانلود dependencyها از npm registry timeout می‌شود. کد برای build استاندارد Next.js 16.3.8 تنظیم شده است، اما ادعای build موفق بدون نصب dependencyها انجام نمی‌شود.

## 11) محدودیت‌های شناخته‌شده

- snapshot-only؛ تاریخچه و chart 7D/30D/90D جعل نشده است.
- notification backend فعال است و روی Vercel به Redis/Upstash نیاز دارد.
- Telegram fan-out فعلی batch محدود دارد اما برای چند هزار subscriber به بالا بهتر است queue/worker مستقل اضافه شود.
- reliability نهایی به upstream و timestamp/quality آن وابسته است.
- Service Worker در حالت offline می‌تواند آخرین snapshot cache‌شده را برگرداند، اما UI وضعیت offline و timestamp را صریح نمایش می‌دهد.

## 12) گام بعدی توصیه‌شده

PostgreSQL یا Supabase + ingestion هر ۳۰ دقیقه، نگهداری quality metadata، سپس فعال‌سازی مدل versioned `historical-v2` پس از حداقل ۳۰ روز نمونه قابل اتکا.


## 13) بروزرسانی Telegram subscriber flow

- `POST /api/telegram/webhook` برای دریافت Updateهای Bot اضافه شد.
- `TELEGRAM_WEBHOOK_SECRET` برای اعتبارسنجی `X-Telegram-Bot-Api-Secret-Token` الزامی است.
- `/start` شناسه private chat را در Redis Set `didban:telegram:subscribers` ذخیره می‌کند.
- `/stop` و `/unsubscribe` عضویت را حذف می‌کنند؛ `/status` و `/help` نیز پشتیبانی می‌شوند.
- `TELEGRAM_CHAT_IDS` همچنان برای admin/channel ثابت قابل استفاده است و با subscriberهای داینامیک dedupe می‌شود.
- notify jobs (`test/check/daily`) به همه subscriberهای ثبت‌شده Telegram ارسال می‌کنند.
- خطاهای دائمی Telegram برای user blocked/deactivated/chat-not-found باعث حذف subscriber داینامیک می‌شوند.
- راه‌اندازی Webhook و تست Production در `docs/notifications.md` مستند شده است.

## 14) بروزرسانی Telegram `/price`

- دستور `/price` اضافه شد و alias داخلی `/market` نیز پشتیبانی می‌شود.
- پاسخ شامل آخرین قیمت طلای ۱۸ عیار، دلار آزاد، مبلغ و درصد حباب آبشده و زمان آخرین بروزرسانی است.
- داده از `getMarketSnapshot()` و همان validation/cache سمت سرور داشبورد گرفته می‌شود؛ هیچ قیمت زنده‌ای hardcode نشده است.
- `/price` برای کارکرد خود به Redis وابسته نیست، بنابراین حتی پیش از عضویت نیز قابل استفاده است.
- اگر upstream بازار موقتاً در دسترس نباشد، Bot پیام خطای فارسی قابل‌فهم می‌دهد و Telegram update بی‌جهت retry نمی‌شود.
- Help/Start/Status و مستندات BotFather برای معرفی `/price` بروزرسانی شدند.
- تست parser و متن پاسخ بازار برای `/price` اضافه شد.
