# دیدبان طلا

[English](README.md) | [نسخهٔ زنده](https://dideban-tala.vercel.app)

PWA فارسی و RTL برای رصد بازار طلای ایران، دلار آزاد، اونس جهانی، آبشده/مثقال، حباب و امتیاز فرصت قابل توضیح.

> این پروژه ابزار پشتیبان تصمیم است، نه سیستم معامله خودکار و نه توصیه قطعی مالی.


## صفحات و امکانات رابط بازطراحی‌شده

با حفظ هویت طراحی اولیه، صفحه اصلی یک دیوار کاشی از قیمت‌های مهم است و هر کاشی به صفحه همان دارایی می‌رود. رنگ هر کاشی نوع دارایی را نشان می‌دهد: زرد طلا، قهوه‌ای تیره آبشده، آبی ارز، سبزآبی اونس و مسی سکه؛ رمزارزها رنگ خودشان را دارند. گوشه هر کاشی تصویر همان دارایی است: پرچم کشور، نماد رمزارز، شمش یا سکه. پرچم‌ها SVG هستند (`components/tiles/flags.tsx`) چون ویندوز ایموجی پرچم را نشان نمی‌دهد. تحلیل طلا و پیشنهاد خرید و فروش در `/gold` است. صفحه سکه، مبلغ و درصد حباب را در قالب یک تابلوی مقایسه نشان می‌دهد. ماشین‌حساب تبدیل ۲۱ نماد، در انتهای صفحه‌های دارایی و به‌صورت مستقل در `/convert` موجود است.

برای جزئیات آخرین بازطراحی `docs/notes/REDESIGN-TASTE-SKILL.md` را ببینید. این نسخه به داده‌های لحظه‌ای و روزانه متکی است و تاریخچه ساختگی نمی‌سازد.

## نمای کلی

- داشبورد mobile-first با رابط dark-first و accent طلایی
- داده زنده از `latest-toman.json`
- provider متمرکز server-side و validation با Zod
- محاسبه مستقل حباب آبشده
- Opportunity Score از ۰ تا ۱۰۰ با دلایل قابل توضیح
- confidence جدا از score و Safety Gate برای داده ضعیف
- TanStack Query برای cache/refetch مرورگر
- PWA نصب‌پذیر با Service Worker اختصاصی
- حالت آفلاین با نمایش صریح cached state
- اعلان Web Push + Telegram/Bale با storage پایدار روی Redis
- عضویت خودکار کاربران Telegram با `/start` و لغو با `/stop`
- دستور `/price` برای دریافت آنی آخرین قیمت طلای ۱۸ عیار، دلار آزاد و حباب آبشده
- تست توابع مالی و notification helpers با Vitest

## اسکرین‌شات

![داشبورد دیدبان طلا](docs/images/dashboard.png)

## پشته فنی

- Next.js latest stable + App Router
- React + TypeScript
- Tailwind CSS v4
- TanStack Query
- Zod
- Lucide Icons
- Vitest
- ESLint + Prettier

برای این نسخه به chart library نیاز نشده است؛ API سری زمانی تاریخی ندارد و chart ساختگی تولید نمی‌شود.

## Taste Skill

پیش از بازطراحی UI، skill زیر را نصب/مطالعه کنید:

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

پارامترهای طراحی این پروژه:

```text
DESIGN_VARIANCE: 6/10
MOTION_INTENSITY: 3/10
VISUAL_DENSITY: 7/10
```

رابط عمداً از hero بزرگ، glassmorphism زیاد، gradientهای نمایشی و dashboard مصنوعی دوری می‌کند.

## نصب و توسعه

```bash
npm install
npm run dev
```

سپس `http://localhost:3000` را باز کنید.

## دستورات تولید

```bash
npm run lint
npm run test
npm run typecheck
npm run build
npm start
```

## منبع بازار و cache

منبع:

```text
https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest-toman.json
```

- revalidate سرور: ۳۰۰ ثانیه
- اگر نسخه کش‌شده بیش از ۳۵ دقیقه عمر داشته باشد، سرور قیمت را مستقیم از منبع می‌گیرد و نسخه کش‌شده فقط جایگزین زمان خطاست
- کش CDN برای `/api/market`: حدود ۶۰ ثانیه
- بروزرسانی خودکار مرورگر: هر ۵ دقیقه و هنگام برگشتن به برگه
- اگر داده بیش از ۱۲۰ دقیقه عمر داشته باشد، پیشنهاد خرید/فروش نمایش داده نمی‌شود
- refresh دستی: بدون پاک‌کردن داده فعلی
- full upstream JSON به browser ارسال نمی‌شود

## Symbolهای اصلی

```text
GOLD_18K_IRR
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
COIN_HALF_IRR
COIN_HALF_BUBBLE_IRR
COIN_QUARTER_IRR
COIN_QUARTER_BUBBLE_IRR
COIN_GRAMI_IRR
COIN_GRAMI_BUBBLE_IRR
```

هر asset با `symbol` پیدا می‌شود، نه index آرایه.

## فرمول حباب

محاسبه مستقل ارزش تئوریک:

```text
(XAU/USD × USD/IRT) / 9.5742
```

اگر `GOLD_17` معتبر و fresh باشد، مرجع provider ترجیح داده می‌شود. مقدار مستقل fallback و consistency check است.

```text
Bubble Amount = Market - Theoretical
Bubble Percent = (Market - Theoretical) / Theoretical × 100
```

`GOLD_17_TRANSFER.change_pct` هرگز به‌عنوان bubble percentage استفاده نمی‌شود.

## فرمول Opportunity Score

```text
Bubble Score = clamp(50 - bubblePercent × 12.5, 0, 100)

Momentum = gold18 × 0.50 + USD × 0.30 + ounce × 0.20
Momentum Score = clamp(50 + Momentum × 10, 0, 100)

Opportunity Score = Bubble Score × 0.75 + Momentum Score × 0.25
```

## confidence و Safety Gate

confidence از 100 شروع می‌شود:

- stale critical input: `-40`
- missing critical input: `-50`
- `spike`: `-20`
- `ohlc_inconsistent`: `-15`
- theoretical divergence > 1%: `-10`
- theoretical divergence > 2%: `-15` اضافه
- timestamp skew > 45 min: `-15`
- عمر کل snapshot بیش از ۱۲۰ دقیقه: confidence حداکثر `40`

اگر confidence کمتر از 60 باشد، label خرید/فروش صادر نمی‌شود و وضعیت `WAIT` نمایش داده می‌شود. داده لازم مفقود باشد، `DATA_UNAVAILABLE` است.

## PWA

- `app/manifest.ts`
- iconهای 192/512/maskable از لوگوی اصلی
- Service Worker در `public/sw.js`
- static assets: Cache First
- navigation: Network First
- `/api/market`: Network First
- offline state با متن صریح «آخرین داده ذخیره‌شده»
- در اولین بازدید، صفحه‌های اصلی با همه فایل‌هایشان و آخرین قیمت‌ها ذخیره می‌شوند و بدون اینترنت باز می‌شوند. صفحه‌های دیگر بعد از اولین بازدید ذخیره می‌شوند.
- پیشنهاد نصب یک بار نمایش داده می‌شود و دکمه نصب همیشه پایین صفحه هست (`hooks/useInstall.ts`). در iOS راهنمای نصب دستی نشان داده می‌شود.
- میان‌برهای آیکون برنامه: طلا، دلار، ماشین‌حساب و فاکتور خرید طلا
- اگر `PAGES` یا روش ذخیره در `public/sw.js` عوض شد، شماره `STATIC_CACHE` را بالا ببرید.

## ساختار

```text
app/
components/
hooks/
lib/market/
lib/analysis/
docs/
tests/
public/branding/
public/icons/
```

Business rules در `lib/analysis` هستند و componentها فقط خروجی را render می‌کنند.

## اعلان‌ها و Telegram Bot

مستند کامل در `docs/notifications.md` است. چک‌لیست مرحله‌به‌مرحله Telegram Production نیز در `docs/telegram-setup.md` قرار دارد. برای Production روی Vercel حداقل این موارد را تنظیم کنید:

```env
CRON_SECRET=
NEXT_PUBLIC_SITE_URL=https://your-domain.example

TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=

KV_REST_API_URL=
KV_REST_API_TOKEN=
```

یا به‌جای `KV_*` از `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN` استفاده کنید.

هر کاربری که Bot را در private chat با `/start` فعال کند، Chat ID او خودکار در Redis ذخیره می‌شود. `/stop` عضویت را حذف، `/status` وضعیت را نمایش می‌دهد و `/price` آخرین قیمت طلای ۱۸ عیار، دلار آزاد و حباب آبشده را از همان provider معتبر سمت سرور برمی‌گرداند. `TELEGRAM_CHAT_IDS` فقط برای گیرنده‌های ثابت/ادمین/Channel اختیاری است.

Webhook Production:

```text
POST /api/telegram/webhook
```

پس از Deploy باید با Bot API و `secret_token` ثبت شود؛ دستور دقیق و تست end-to-end در `docs/notifications.md` آمده است.

## استقرار روی Vercel

1. repository را روی GitHub/GitLab قرار دهید.
2. در Vercel import کنید.
3. Build Command همان `npm run build` است.
4. برای notification backend یک Upstash Redis/Vercel KV متصل کنید.
5. ENVهای موردنیاز از `.env.example` را در Production تنظیم و Redeploy کنید.
6. اگر Telegram فعال است، Webhook را روی `/api/telegram/webhook` ثبت کنید.
7. Node.js LTS جدید توصیه می‌شود.

## محدودیت‌ها

- API فعلی snapshot-only است.
- chartهای 24H/7D/30D/90D عمداً وجود ندارند.
- notification state و subscriberها روی Upstash Redis/Vercel KV نگهداری می‌شوند؛ در توسعه محلی fallback فایل `.data/notify-store.json` وجود دارد.
- fan-out فعلی Telegram برای تعداد کم تا متوسط subscriber مناسب است؛ در مقیاس خیلی بزرگ باید queue/worker اضافه شود.
- reliability نهایی به کیفیت و تازگی upstream وابسته است.

## Roadmap

بهترین گام بعدی: PostgreSQL/Supabase + ingestion زمان‌بندی‌شده هر ۳۰ دقیقه. جزئیات در `docs/historical-data.md` آمده است.

## صفحات و امکانات جدید

- `/` — **کاشی‌های قیمت (صفحه اصلی)**؛ طلا، دلار، یورو، سکه‌ها، اونس، آبشده، رمزارزها، ارزهای دیگر، پیشنهاد دیدبان و ماشین‌حساب.
- `/gold` — **طلای ۱۸ عیار** با پیشنهاد خرید و فروش، حباب آبشده، دامنه روز، طلای ۲۴ عیار، نبض بازار و اعتبار داده.
- `/melted` — **آبشده**؛ نرخ معاملاتی، عمده و نقدی، مثقال و جزئیات حباب.
- `/ounce` و `/crypto/usdt|btc|eth` — **اونس جهانی و رمزارزها** با معادل تومانی.
- `/currencies/usd` — **تحلیل دلار آزاد**؛ قیمت، تغییر روزانه، سقف/کف، جایگاه قیمت، دامنه درصدی روز، نرخ ضمنی برابری یورو/دلار و ارزهای مرتبط.
- `/currencies/eur` — **تحلیل یورو آزاد** با همان جزئیات و برابری ضمنی دلار/یورو.
- `/currencies/aed|gbp|try|cad|chf|cny` — همان صفحه برای ارزهای دیگر.
- `/coins` — **سکه و حباب**؛ سکه امامی، بهار آزادی، نیم، ربع و گرمی به‌همراه مبلغ حباب، درصد حباب و رتبه‌بندی آن‌ها. هر سکه صفحه خودش را هم دارد: `/coins/bahar|half|quarter|gerami`.
- `/convert` — **ماشین‌حساب** با دو بخش:
  - تبدیل: در هر کدام از دو کادر بنویسید، دیگری حساب می‌شود. همان مقدار هم‌زمان به همه واحدهای دیگر نمایش داده می‌شود. با `?from=USD` از یک دارایی مشخص شروع می‌شود.
  - فاکتور خرید طلا (`?tab=buy`): از وزن به مبلغ، یا از بودجه به وزن. فرمول در `lib/conversion/purchase.ts` است: سود روی «طلا + اجرت» و مالیات فقط روی «اجرت + سود» حساب می‌شود. پیش‌فرض‌ها (اجرت ۱۵٪، سود ۷٪، مالیات ۱۰٪) قابل ویرایش‌اند و اگر نرخ قانونی عوض شد باید `PURCHASE_DEFAULTS` به‌روز شود.

نام، رنگ، تصویر و آدرس هر دارایی فقط در `lib/market/asset-visuals.ts` تعریف می‌شود.

قیمت‌های یورو (`EUR_IRR_FREE`)، پوند (`GBP_IRR_FREE`)، درهم (`AED_IRR_FREE`)، سکه بهار آزادی (`COIN_BAHAR_IRR`) و حباب آن (`COIN_BAHAR_BUBBLE_IRR`) به لیست نمادهای واقعی منبع افزوده شده‌اند. طلای ۲۴ عیار در صفحه طلا نمایش داده می‌شود.

### محدودیت‌های داده و صحت محاسبات

- نرخ ضمنی برابری EUR/USD از تقسیم دو قیمت تومانی بازار آزاد ایران به دست می‌آید؛ **نرخ بین‌بانکی فارکس نیست**.
- مبلغ حباب هر سکه مستقیماً از API دریافت می‌شود. درصد حباب = `bubble / (coinPrice - bubble) × 100`. بنابراین درصد حباب، مشتق همان رقم حباب منبع است؛ مدل ارزش‌گذاری مستقل تازه‌ای برای سکه محسوب نمی‌شود.
- نرخ ضمنی و درصد حباب فقط زمانی محاسبه می‌شوند که هر دو ورودی قیمت معتبر، هم‌واحد، بدون پرچم کیفیت و غیرقدیمی داشته باشند و اختلاف زمان مشاهداتشان بیشتر از ۶۰ دقیقه نباشد.
- برای داده‌های قدیمی یا نامعتبر، **عدد ساختگی یا حدسی** تولید نمی‌شود. مبلغ حباب خام ممکن است همراه با هشدار نمایش داده شود اما مشتقات نامعتبر خالی می‌مانند.
- این منبع داده‌های OHLC و تغییر **روزانه** را دارد ولی در snapshot فعلی تاریخچه معتبر چندروزه ارائه نمی‌کند؛ به همین دلیل نمودار تاریخی، میانگین متحرک یا پیش‌بینی قیمت نمایش داده نشده است.

برای بررسی محاسبات اضافه‌شده، `npm run test` را اجرا کنید (`tests/market-insights.test.ts`).
