# Skill Market Scanner — Chrome Extension (Experimental)

## What it does
- Runs only after you press **START LIVE SCAN** in the extension popup.
- Uses Chrome's `captureVisibleTab` permission to take a screenshot of the active tab periodically.
- Analyzes visible colored candle-like shapes in the screenshot and overlays possible labels such as Doji, Hammer, Shooting Star, Engulfing, Inside/Outside Bar, Tweezer, Morning/Evening Star and basic three-candle patterns.
- **STOP & CLEAR** stops capture and removes labels.

## Install on desktop Chrome
1. Download the repository ZIP: https://github.com/mdarafathassan8-code/Skill/archive/refs/heads/main.zip
2. Extract the ZIP.
3. Open `chrome://extensions` in desktop Chrome.
4. Turn on **Developer mode**.
5. Click **Load unpacked**.
6. Select the extracted `Skill-main/extension` folder (the folder containing `manifest.json`).
7. Open `https://market-qx.info` and load the chart.
8. Click the puzzle-piece icon, pin **Skill Market Scanner**, click its icon, then **START LIVE SCAN**.

## Important limitations
- This is an experimental visual prototype. It estimates candle bodies/wicks from screenshots; it does not read the platform's private feed or exact OHLC.
- Some chart themes, zoom levels, overlays, or fast movement can cause missed or false detections.
- It does not yet reliably implement all 11 requested categories, full Market Structure, BOS/CHoCH, SMC, support/resistance, or alerts.
- Labels are educational estimates only, not trade recommendations. Test on demo mode first.
- Desktop Chrome/Edge is required for this unpacked extension. Standard Chrome on Android does not install unpacked extensions.
