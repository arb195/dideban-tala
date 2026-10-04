# معماری پیشنهادی داده تاریخی

نسخه اول دیدبان طلا عمداً دیتابیس ندارد و هیچ داده تاریخی را جعل نمی‌کند. API فعلی فقط آخرین snapshot را ارائه می‌دهد.

## گام بعدی پیشنهادی

برای نسخه تاریخی از PostgreSQL یا Supabase استفاده شود و یک job زمان‌بندی‌شده تقریباً هر ۳۰ دقیقه snapshot بازار را ذخیره کند.

نمونه رکورد:

```ts
{
  timestamp,
  gold18,
  usd,
  ounce,
  marketMesghal,
  theoreticalMesghal,
  bubbleAmount,
  bubblePercent
}
```

قبل از ذخیره باید همان validation و quality gate نسخه فعلی اجرا شود. رکوردهای stale یا malformed بهتر است حذف نشوند؛ با metadata کیفیت ذخیره شوند تا audit ممکن باشد.

## قابلیت‌های بعد از حداقل ۳۰ روز داده معتبر

- میانگین ۷، ۳۰ و ۹۰ روزه
- percentile حباب در ۹۰ روز
- انحراف معیار و volatility
- moving averages
- bubble z-score
- تحلیل تغییر رژیم بازار

## مدل تاریخی پیشنهادی

پس از وجود حداقل ۳۰ روز sample قابل اتکا:

```text
bubblePercentile90d = percentileRank(bubbleHistory90Days, currentBubblePercent)
historicalBubbleScore = 100 - bubblePercentile90d

Opportunity Score = historicalBubbleScore × 0.55
                  + currentBubbleScore × 0.25
                  + momentumScore × 0.20
```

این مدل باید با نسخه‌ای مثل `historical-v2` منتشر شود و اپلیکیشن نباید بدون اعلام نسخه از `snapshot-v1` به مدل تاریخی سوییچ کند.

## زمان‌بندی و نگهداری

- Cron: هر ۳۰ دقیقه
- کلید idempotency: بازه زمانی snapshot + generated_at
- Retention خام: حداقل ۱۸۰ روز
- Aggregation: روزانه برای windowهای بلندمدت
- Audit: ذخیره source timestamp و quality flags کنار هر snapshot
