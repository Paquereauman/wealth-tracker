# Wealth — personal net-worth tracker for Android

A small, offline-first Android app to follow your whole net worth in one place:
bank accounts in euros and yuans, Chinese wallets (WeChat Pay, Alipay), crypto
and the stocks you hold at Interactive Brokers. Prices refresh every time you
open it, and a point is added to your history each day, so the curve builds itself.

<p align="center">
  <img src="docs/screenshots/home.png" width="23%">
  <img src="docs/screenshots/chart.png" width="23%">
  <img src="docs/screenshots/edit.png" width="23%">
  <img src="docs/screenshots/stocks.png" width="23%">
</p>

> The screenshots use sample data.

## Install

Download `Wealth.apk` from the [latest release](https://github.com/Paquereauman/wealth-tracker/releases/latest) and open it on your Android phone (allow installs from unknown sources). The app starts with sample data: replace it in the Edit tab.

## Features

- **Home**: total in € and ¥, change since the last snapshot, allocation by asset, live prices.
- **Chart**: net-worth curve (1M · 3M · 6M · 1Y · All) with touch scrubbing, start / current / gain / high.
- **Projection**: 6 months to 10 years ahead. Monthly savings are computed from your own track
  record (least-squares trend over your history), or set by hand, with an optional yearly return.
- **Your own accounts**: add any account with a name and a currency (Revolut in EUR, HSBC in HKD, a USD account…); it is valued in € with the live rate. Hold it to rename or delete.
- **Any crypto**: add a coin by its symbol (ETH, XRP, DOGE…); the price is checked before it is added.
  Long-press a coin to remove it.
- **Enter in € or in quantity**: tap the unit next to a coin to type its value in euros; the app works
  out the real quantity from the live price.
- **Crypto-to-crypto transfer**: convert part of one coin into another at today's price, with a fee %,
  and keep a log of the swaps.
- **Stocks and ETFs (Interactive Brokers)**: search by name or ticker across markets, with a list of popular ETFs (VOO, QQQ, CSPX.L, IWDA.AS, CW8.PA…); add positions, quantity and average
  price; buy more (weighted average price), sell, delete; value vs invested chart, daily change.
- Stablecoins (USDT, USDC) valued with the live USD→EUR rate.
- Backup: export / import all data as JSON.

## Data and privacy

Everything stays on the phone (WebView `localStorage`). No account, no server, no tracking.
The app only calls public price APIs, each with fallbacks so it keeps working when one is blocked:

| What | Sources |
| --- | --- |
| Crypto | CryptoCompare → Coinbase → CoinGecko → Binance |
| FX (CNY, USD…) | open.er-api.com → frankfurter.app |
| Stocks | Tencent Finance (works in mainland China) → Yahoo Finance → Nasdaq.com, all free and keyless |

Stock quotes go through a small native bridge (`NativeNet` in `MainActivity.kt`) so they are not
blocked by CORS.

## Build

Requirements: Android SDK, JDK 17, Gradle 8.7.

```powershell
.\deploy.ps1          # build, install on the connected phone and launch
.\deploy.ps1 -Demo    # same, as a separate "demo" copy with sample data
```

Or with plain Gradle: `gradle assembleDebug` → `app/build/outputs/apk/debug/app-debug.apk`.

## Structure

```
app/src/main/java/fr/paquereau/richesse/MainActivity.kt   WebView + asset loader + native fetch bridge
app/src/main/assets/index.html                            UI, prices, charts, projection, crypto
app/src/main/assets/bourse.js                             Stocks module (Interactive Brokers positions)
```

Minimum Android 8.0 (API 26).
