# Skill Market Scanner (Chrome Extension MVP)

This extension captures screenshots of the active tab after the user presses **Start scan**, then looks for green/red candle-like pixel groups and places approximate labels over the visible chart.

## Install (desktop Chrome/Edge)
1. Download the repository ZIP from GitHub and extract it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the `extension` folder.
5. Open a supported chart page, click the extension icon, then **Start scan**.

## Important limitations
- This MVP labels approximate green/red candle-like groups only. It does not yet verify OHLC, identify Hammer/Engulfing/BOS/SMC, or produce trading signals.
- Browser screenshot capture is user-initiated and runs while the extension is active.
- Standard Chrome on Android does not support installing unpacked Chrome extensions. Use desktop Chrome/Edge, or an Android browser that explicitly supports extensions; compatibility may vary.
- Never treat these visual labels as trading advice.
