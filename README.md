# Website X-Ray

A Chrome extension to inspect website health, technology stack, performance, security, SEO, accessibility, privacy, and network behavior.

## Overview

Website X-Ray scans the current website using browser and DOM APIs, then generates a technical report in a modern dashboard.

## Installation

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Load in Chrome

1. Open `chrome://extensions`
2. Enable Developer mode
3. Load unpacked
4. Select the `dist/` folder

## Permissions

- `activeTab` — required to interact with the active tab when the user starts a scan.
- `scripting` — required to inject the content script into the page being analyzed.
- `storage` — required to store scan history locally.

## Privacy

The extension does not transmit scan data to any server by default.
All scan history is stored locally in Chrome storage.
