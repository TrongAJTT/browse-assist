# Browse Assist — Architecture & Design Guide

This document provides a comprehensive overview of the system architecture of Browse Assist, the bi-directional data flow between Manifest V3 contexts, and the UI design philosophy.

---

## 1. System Layer Architecture

Browse Assist is built on the **Plasmo Framework (Manifest V3)**, structured across three completely isolated execution contexts:

```mermaid
graph TD
    subgraph UI Context
        P[Popup / popup.tsx] -->|useStorage| S[(Plasmo Storage)]
        O[Options / options.tsx] -->|useStorage| S
        P --> C[I18nProvider & Shared UI Components]
        O --> C
    end

    subgraph Service Worker Context
        B[Background / background.ts] -->|storage.watch| S
        B -->|session state| SS[(chrome.storage.session)]
        B --> CM[chrome.contextMenus]
        B --> CMD[chrome.commands]
        B --> TABS[chrome.tabs / chrome.search]
    end

    subgraph Web Page Context
        CS[Content Script / content.ts] -->|storage.watch & SiteRules| S
        CS --> WD[wheelDispatcher: capture / bubble]
        CS -->|activate / deactivate| F1[Allow Right Click]
        CS -->|activate / deactivate| F2[Context Menu Actions]
        CS -->|activate / deactivate| F3[Super Drag]
        CS -->|activate / deactivate| F4[Smooth Scroll]
        CS -->|activate / deactivate| F5[Mouse Pin-to-Zoom]
        CS -->|activate / deactivate| F6[Universal PiP]
        CS -->|activate / deactivate| F7[Video Wheel Control]
        CS -->|activate / deactivate| F8[Quick Scroll]
        CS -->|activate / deactivate| F9[Color Picker]
        CS -->|activate / deactivate| F10[Element Toys]
        CS -->|activate / deactivate| F11[Quick Hub]
        CS -->|activate / deactivate| F12[Image Hover Preview]
    end
```

### Context Isolation Principles:
1. **Popup & Options UI (`src/popup.tsx`, `src/options.tsx`)**:
   - Popup executes when clicking the toolbar icon; Options provides the full-page dashboard (module cards, live `chrome.commands` table, Per-Site Rules manager, and storage reset).
   - Must never interact directly with the web page DOM (no DOM calls targeted at web tabs).
   - Wrapped in root `<I18nProvider>` (`src/core/i18nContext.tsx`) with lazy-loaded UI locales (`src/core/i18nUi.ts`), deep-imported tree-shaken icons (`src/components/icons.ts`), and manifest-resolved app icon (`src/core/assets.tsx`).
   - Reads and writes persistent configurations (`browse_assist_settings`, `browse_assist_site_rules`) via `@plasmohq/storage/hook` (`useStorage`).
2. **Background Service Worker (`src/background.ts`)**:
   - Headless context without a DOM (`window` and `document` do not exist).
   - Responsible for registering Context Menus (with fingerprint-guarded deduplication), listening to global hotkeys (`chrome.commands`), and handling tab/search operations.
   - Persists transient worker session state (e.g. Universal PiP `browse_assist_active_pip_session`) in `chrome.storage.session` so Service Worker hibernation never loses active tab tracking.
3. **Content Script (`src/content.ts`)**:
   - Injected into web pages. Evaluates Per-Site Rules (`src/core/siteRules.ts`) including SPA URL changes (`src/core/spaUrlWatcher.ts`) before activating features.
   - **Never import React/JSX components, hooks, `~core/i18nUi`, or `lucide-react` runtime code**. Only import pure modular logic from `src/features/*/logic.ts`, `~core/i18n`, and shared core utilities.
   - Uses `reconcileFeature()` diffing so unrelated setting updates never tear down unaffected features, calling `activate()` or `deactivate()` immediately without requiring a page reload, and passes pre-resolved `{ settings, siteRules }` context into Quick Hub.
4. **Central Wheel Dispatcher (`src/core/wheelDispatcher.ts`)**:
   - Coordinates all wheel-handling features using priority ordering across `"capture"` and `"bubble"` phases (`image-hover-preview: 150`, `video-wheel-control: 100`, `mouse-zoom: 50` in capture; `smooth-scroll: 10` in capture for `aggressive` or bubble for `smart`) to prevent conflicting scroll/zoom triggers.
5. **Unified Design System (`docs/design-system.md`)**:
   - Popup and Options consume semantic CSS tokens (`src/style.css` + `tailwind.config.js`), while in-page Shadow DOM overlays are created via `src/core/shadowHost.ts` and consume unified `--ba-*` CSS tokens from `src/core/shadowTokens.ts` (supporting both Adaptive page theming via `detectPageTheme` and Dark-Locked HUD surfaces).
6. **Multi-Layer Verification (`Vitest + Playwright MV3 E2E`)**:
   - `src/**/*.test.{ts,tsx}` covers core logic, UI components, background handlers, and locale parity with Vitest + JSDOM; `e2e/*.spec.ts` runs real Chromium persistent-context MV3 smoke tests against `build/chrome-mv3-prod`.

---

## 2. Two-Tier State Management

### Tier 1: Persistent Single Source of Truth (`@plasmohq/storage`)
- **Default Storage Key**: `"browse_assist_settings"` (defined in `src/core/types/`).
- Setting mutations from the popup automatically sync across to Content Scripts and the Service Worker in real time without manual `chrome.runtime.sendMessage` boilerplate.
- Transient worker state (such as active PiP tab/window metadata) lives in `chrome.storage.session` via `src/features/picture-in-picture/background.ts`.

### Tier 2: Local Ephemeral State (`useState` / `useReducer`)
- Dedicated to transient UI state:
  - Active popup tab selection.
  - In-popup feature search queries.
  - Hover states, tooltips, and toast notifications.
  - Expand/collapse animation state for feature settings cards.

---

## 3. Feature Lifecycle Contract

Every content-script module (`src/features/<feature>/logic.ts`) must implement the standard contract:

```typescript
export function activate(): void {
  // Attach event listeners, inject temporary styling
}

export function deactivate(): void {
  // Remove all event listeners, remove injected overlays/styles
}
```

This prevents memory leaks, duplicate event triggers, and unintended behavior when users toggle features on/off live.
