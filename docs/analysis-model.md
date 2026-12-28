# مدل تحلیل دیدبان طلا

نسخه فعال مدل: `snapshot-v1`

این مدل برای پشتیبانی از تصمیم‌گیری طراحی شده است و سیستم معامله خودکار یا تضمین سود نیست.

## ارزش تئوریک مثقال

محاسبه مستقل:

```text
(XAU/USD × USD/IRT) / 9.5742
```

اگر مقدار `GOLD_17` معتبر، مثبت و تازه باشد، همان مقدار مرجع اصلی ارزش تئوریک است. محاسبه مستقل به‌عنوان fallback، کنترل سازگاری و ابزار عیب‌یابی نگه داشته می‌شود. این دو مقدار با هم میانگین‌گیری نمی‌شوند.

## حباب آبشده

```text
Bubble Amount = Market Price - Theoretical Price
Bubble Percent = (Market Price - Theoretical Price) / Theoretical Price × 100
```

اولویت قیمت بازار:

1. `GOLD_MELTED_TRANSFER`
2. `GOLD_MESGHAL_IRR`
3. `GOLD_FUTURES`

ابتدا اولین مقدار معتبر و غیرقدیمی انتخاب می‌شود. اگر هیچ ورودی تازه‌ای موجود نباشد، یک مقدار معتبر قدیمی فقط برای نمایش/تحلیل محافظه‌کارانه انتخاب می‌شود و Safety Gate سیگنال را به `WAIT` محدود می‌کند.

`GOLD_17_TRANSFER.price` فقط به‌عنوان «حباب اعلامی منبع» نگهداری می‌شود. `GOLD_17_TRANSFER.change_pct` درصد حباب محسوب نمی‌شود.

## امتیاز حباب

```text
Bubble Score = clamp(50 - bubblePercent × 12.5, 0, 100)
```

## مومنتوم

```text
Momentum = gold18.changePercent × 0.50
         + usd.changePercent × 0.30
         + ounce.changePercent × 0.20

Momentum Score = clamp(50 + Momentum × 10, 0, 100)
```

## امتیاز فرصت

```text
Opportunity Score = Bubble Score × 0.75 + Momentum Score × 0.25
```

امتیاز فقط در UI گرد می‌شود؛ محاسبات داخلی با دقت کامل باقی می‌مانند.

## آستانه سیگنال

```text
>= 80  STRONG_BUY
>= 65  BUY
>= 45  NEUTRAL
>= 30  SELL
< 30   STRONG_SELL
```

اگر confidence کمتر از 60 باشد، خروجی `WAIT` است. اگر داده‌های لازم برای محاسبه کامل موجود نباشند، خروجی `DATA_UNAVAILABLE` است. اگر منبع بازار انتخاب‌شده stale باشد، خروجی actionable صادر نمی‌شود.

## confidence

شروع از 100:

```text
critical input stale:                 -40
critical input missing:               -50
quality contains spike:               -20
quality contains ohlc_inconsistent:   -15
theoretical difference > 1%:          -10
theoretical difference > 2%:          -15 additional
timestamp skew > 45 minutes:          -15
```

### عمر کل snapshot

پرچم `stale` منبع داخل خود snapshot ثابت می‌ماند و کهنه‌شدن نسخه کش‌شده را نشان نمی‌دهد. برای همین `lib/analysis/age-gate.ts` عمر `generated_at` را جداگانه بررسی می‌کند. اگر بیش از ۱۲۰ دقیقه گذشته باشد، confidence حداکثر ۴۰ و سیگنال `WAIT` می‌شود. این کنترل هم در سرور و هم در مرورگر اجرا می‌شود، چون صفحه ممکن است ساعت‌ها باز یا آفلاین بماند.

در نسخه فعلی penalty فقط روی ورودی‌هایی اعمال می‌شود که واقعاً در محاسبه حباب/مومنتوم استفاده شده‌اند. امتیاز بین 0 و 100 clamp می‌شود.

## محدودیت‌ها

- API فعلی فقط snapshot آخر را ارائه می‌کند.
- هیچ میانگین ۷/۳۰/۹۰ روزه، volatility، percentile یا chart تاریخی در `snapshot-v1` فعال نیست.
- مدل heuristic است و تضمین آماری یا توصیه قطعی معامله نیست.
- اختلاف timestamp یا convention منبع می‌تواند اختلاف بین ارزش تئوریک provider و محاسبه مستقل ایجاد کند.

## منبع داده

`https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest-toman.json`
