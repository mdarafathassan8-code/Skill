# Skill Market Scanner

A bookmarklet-loaded JavaScript project for the user's market-chart scanner.

## Current status

This is the initial UI/loader foundation only. It does **not** yet perform technical analysis or generate BUY/SELL signals. The current script deliberately reports that verified candle OHLC data is not connected, rather than guessing from canvas pixels or trade-history values.

## Files

- `scanner.js` — small dashboard shell, draggable on mouse/touch.
- `bookmarklet.txt` — bookmarklet loader URL/code.

## Install

1. Open the repository's `scanner.js` raw URL:
   `https://raw.githubusercontent.com/mdarafathassan8-code/Skill/main/scanner.js`
2. Create a Chrome bookmark and edit its URL to the one-line code in `bookmarklet.txt`.
3. Open the supported chart page and activate the bookmark.

## Next development step

Implement and validate a platform-specific chart-data adapter for market-qx.info. The adapter must read actual candle OHLC/timeframe data before any automatic pattern, structure, SMC, indicator, or direction analysis can be trusted. Other platforms need separate adapters.
