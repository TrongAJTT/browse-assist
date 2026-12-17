---
name: debug-extension
description: >-
  Detailed guide for debugging Chrome Manifest V3 extensions built with Plasmo,
  covering Popup, Content Scripts, Service Worker, and common pitfalls.
---

# Chrome Extension Debugging Guide (Manifest V3)

When developing with Plasmo, extensions build into:
- Chromium dev / prod: `build/chrome-mv3-dev` / `build/chrome-mv3-prod`
- Firefox dev / prod: `build/firefox-mv3-dev` / `build/firefox-mv3-prod`

## 1. Loading the Extension Manually

### Chromium (Chrome / Edge / Brave)
1. Navigate to `chrome://extensions/`.
2. Enable **Developer mode** in the top right corner.
3. Click **Load unpacked** and select `build/chrome-mv3-dev` (or `build/chrome-mv3-prod` from project root).

### Mozilla Firefox
1. Run `pnpm dev:firefox` (or `pnpm exec plasmo build --target=firefox-mv3`).
2. Navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...** and select `manifest.json` inside `build/firefox-mv3-dev`.

---

## 2. Debugging with Playwright E2E

For real Chromium MV3 runtime bugs (Service Worker messaging, lazy locale chunks, `wheelDispatcher`, or closed Shadow DOM overlays):
- Run headed smoke suite: `pnpm test:e2e:headed`
- Build prod bundle + run suite: `pnpm test:e2e:build`
- Open interactive failure trace/screenshots: `pnpm exec playwright show-report`

---

## 2. Debugging Isolated Contexts

In Manifest V3, the extension operates across 3 isolated execution environments:

### A. Debugging Popup UI
- Right-click the Browse Assist extension icon on the browser toolbar.
- Select **Inspect popup**.
- Dedicated DevTools window will open:
  - **Elements tab**: Inspect DOM nodes and active Tailwind classes.
  - **Console tab**: View React rendering errors and logs.
  - **Application > Storage > Extension Storage**: Directly inspect entries stored in `chrome.storage.local`.

### B. Debugging Content Scripts (Running on web pages)
- Open any web page (e.g. https://example.com).
- Press `F12` or right-click > **Inspect** to open page DevTools.
- Open the **Console tab**:
  - In the context dropdown (defaults to `top`), switch to `Browse Assist (Extension)` to evaluate commands in the extension context, or observe logs produced by `content.ts`.
- Open the **Sources tab**:
  - In the left sidebar, navigate to **Content scripts** > locate the extension to set breakpoints in `content.ts` and feature `logic.ts` files.

### C. Debugging Service Worker (Background)
- Navigate to `chrome://extensions/`.
- Locate the **Browse Assist** card.
- Click the blue link labeled **service worker** (next to "Inspect views").
- The background DevTools window opens for debugging context menus, lifecycle events, and global commands.

---

## 3. Common Issues & Solutions

| Issue | Cause | Resolution |
|---|---|---|
| `Cannot preventDefault inside passive event listener` | Chrome defaults `wheel` listeners to passive | Specify `{ passive: false }` when calling `addEventListener("wheel", fn, { passive: false })`. |
| Storage does not sync between Popup and Content Script | Missing `storage` permission or mismatched key | Verify `"storage"` is listed in `permissions` in `package.json` and ensure identical storage key name is used. |
| Context menus do not appear | Service worker failed to register or update | Visit `chrome://extensions/` and click the circular Reload button on the extension card. |
| Tailwind CSS styles not applying | Missing CSS import or build pipeline misconfiguration | Verify `import "~style.css"` exists in `popup.tsx` and check `postcss.config.js`. |
