# Dideban Tala

A Persian, right-to-left web app that tracks Iran's gold, coin and currency prices and explains whether gold is trading above or below its theoretical value.

**[Live demo](https://dideban-tala.vercel.app)** | [راهنمای فارسی](README.fa.md)

![Dashboard with the current recommendation and the 18-karat gold price](docs/images/dashboard.png)

<img src="docs/images/mobile.png" alt="The same dashboard on a phone" width="280">

## What it does

- Shows live prices for gold, coins, the free-market dollar and euro, and the global ounce.
- Calculates the "bubble": the gap between the market price of melted gold and its value based on the ounce price and the dollar rate.
- Combines the bubble and the daily trend into a score from 0 to 100, and lists the reasons behind it.
- Converts between 21 currencies, gold units, coins and crypto assets.
- Sends alerts through Web Push, Telegram and Bale when the signal changes, plus a daily price report.
- Installs as an app and keeps working offline, with cached data clearly labelled.

The score is a decision aid, not financial advice.

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, TanStack Query, Zod, Redis (Upstash), Vitest. Deployed on Vercel.

## How it is built

- **Server-side data layer.** One provider fetches the market feed, validates each item with Zod and sends the browser only the fields it needs.
- **Pure calculation functions.** The bubble, momentum, confidence and score live in `lib/analysis`, separate from the UI, and are unit tested.
- **Safety gate.** Stale, missing or inconsistent inputs lower a confidence value. Below 60, or when the prices are more than two hours old, the app stops giving a buy or sell signal.
- **Installable, works offline.** The first visit saves the main pages with their scripts, styles and the latest prices, so they open without a connection. The service worker uses network first for prices and pages, and cache first for static files.
- **Protected endpoints.** Notification jobs and the Telegram webhook require a secret, compared in constant time.

```text
app/          routes and API handlers
components/   UI
lib/market/   data provider, schema and normalization
lib/analysis/ calculations
lib/notifications/ Web Push, Telegram and Bale
tests/        Vitest tests
docs/         detailed notes (in Persian)
```

## Run it locally

```bash
npm ci
npm run dev
```

Then open `http://localhost:3000`. The dashboard needs no environment variables. Notifications do; copy the names from [`.env.example`](.env.example).

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Known limits

- The data feed refreshes about every 30 minutes and is a snapshot, so there are no historical charts.
- Coin bubble amounts come from the data source; the app calculates only the percentage.

## Data source

Prices come from [Iran Market Data](https://github.com/iran-market/iran-market.github.io), a free public JSON feed.

## Font

The interface uses [Vazirmatn](https://github.com/rastikerdar/vazirmatn), licensed under the [SIL Open Font License](app/fonts/Vazirmatn/OFL.txt).
