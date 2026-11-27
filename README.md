# >_ Kick Optimizer

Ultra-lightweight Chromium extension (`Manifest V3`, ~14 KB total, zero external dependencies) built to eliminate FPS drops, main-thread freezes, and background telemetry bloat on **Kick.com** while keeping its native dark/green UI, live chat, and **7TV** 100% intact.

## Why does Kick feel slow?

Profiling `kick.com` during normal navigation reveals three major bottlenecks:
1. **1,650+ simultaneous CSS animations** (`skeleton`, `pulse`, `ping`) and dozens of GPU `backdrop-filter: blur()` layers across 6,000+ DOM nodes on the home feed, causing severe frame drops and >1s main-thread `LongTasks`.
2. **20+ third-party trackers, ad pixels, and RUM SDKs** firing in the background (TikTok Pixel, Meta Pixel, Datadog RUM, Datazoom, Mux Litix, UseInsider, Quora, OneTrust, DoubleClick/Sodar).
3. **Eager background video decoding & off-screen DOM rendering** (auto-playing live streams on the front page, hidden `preview.mp4` / `.webm` videos, and 20+ horizontal carousels laid out off-screen at once).

## How it works

- **Browser-level network blocking (`declarativeNetRequest`):** Blocks 23 telemetry, pixel, ad-script, and `preview.mp4` endpoints inside Chromium's network stack before a single byte is downloaded or parsed.
- **Surgical animation & GPU blur killer:** Disables the ~1,650 infinite pulse/skeleton loops and `backdrop-filter` layers without touching tooltip transitions, popovers, or animated **7TV** emotes.
- **Off-screen carousel virtualization (`content-visibility: auto`):** Prevents Chromium from computing layout and paint for off-screen browse rows until scrolled into view.
- **Background `<video>` control:** Pauses front-page stream auto-play (click-to-play still works normally) and decorative background videos while leaving the main channel `IVS` player untouched.
- **Live control popup:** Kick-styled popup showing real-time `DOM Nodes`, active `Animations`, and `7TV` status, with instant per-feature toggles (no reload required).

## Compatibility

Leaves `cdn-cgi` (Cloudflare), `recaptcha`, `Amazon IVS`, chat WebSockets, and **7TV** (`#seventv-root` & chat portals) completely untouched. Login, live chat, and 7TV emotes work out of the box.

## Project Structure

| File | Description |
| :--- | :--- |
| `manifest.json` | `Manifest V3` config with minimal permissions (`storage`, `declarativeNetRequest`). |
| `rules_telemetry.json` | Static network rules blocking trackers, RUM, and pixels (TikTok, Meta, Datadog, Datazoom, Litix, UseInsider, Quora, OneTrust). |
| `rules_ads.json` | Static network rules blocking external ad scripts (`DoubleClick`, `Sodar`) and hidden video previews (`preview.mp4`, `follow-animation.webm`). |
| `kick-lite.css` | `document_start` stylesheet (infinite animation & blur suppression, `content-visibility`, promo cleanup). |
| `content.js` | Lightweight SPA lifecycle handler, front-page auto-play limiter, and live stats bridge. |
| `popup.html` / `popup.css` / `popup.js` | Real-time toggle UI and page telemetry readout. |

## Quick Install (Chrome / Brave / Edge / Opera)

1. Download this repository (`Code -> Download ZIP` and extract it) or clone it:
   ```bash
   git clone https://github.com/Sluwh/Kick-Optimizer.git
   ```
2. Open `chrome://extensions` in your browser.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the extracted folder.
