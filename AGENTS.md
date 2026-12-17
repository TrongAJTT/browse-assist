# Browse Assist — Project Rules & Guidelines

Browse Assist is a browser extension (Manifest V3) inspired by the "PowerToys for Web Browsing" philosophy, consolidating 12 Quality of Life (QoL) web utilities plus Per-Site Rules and an Options dashboard:
1. **Allow Right Click**: Restore context menus, copying, and selection on restrictive websites (Hotkey `Alt+R`).
2. **Context Menu Actions**: Copy Link Text, Clean Link on Copy (strip tracking queries such as `utm_*`, `fbclid`...), Markdown Link Copy.
3. **Super Drag**: Drag text to search Google in a new tab; drag links to open them in background tabs.
4. **Smooth Scrolling**: Silky smooth scrolling via interpolated wheel events with presets (`balanced`, `ultra`, `snappy`, `custom`), routed through `wheelDispatcher`.
5. **Mouse Pin-to-Zoom**: Zoom into/out of the page area centered on the mouse cursor using modifier keys (`Alt`, `Shift`...) + wheel scroll.
6. **Universal Picture-in-Picture**: Trigger PiP for currently playing videos via hotkey `Alt+P` or floating hover button.
7. **Video Wheel Control**: Adjust video volume, playback speed, seek (`0–9` keys or wheel), Hold-to-Boost (`X`), and frame capture on HTML5 videos.
8. **Quick Scroll**: Double-click edges, floating buttons, or hold-and-drag pan autoscroll to jump or glide smoothly to top or bottom.
9. **Color Picker**: Eyedropper magnifier zooming into individual pixels to copy HEX/RGB/HSL color codes instantly (Hotkey `Alt+Shift+C`).
10. **Element Toys**: Inspect, zap, edit text, or reposition elements on any web page, with automatic scroll unfreezing (Hotkey `Alt+Shift+Z`).
11. **Quick Hub**: Floating on-page launcher / pie-grid menu providing instant access to active tools and actions.
12. **Image Hover Preview**: Preview full-resolution images on hover with Scroll-to-Pin mode, cursor-centered zoom/pan, and adaptive theme footer.

---

## 1. Tech Stack Constraints

- **Framework**: [Plasmo Framework](https://docs.plasmo.com/) (Manifest V3).
- **Language**: TypeScript (Strict mode, avoid loose `any` types, declare clear schemas in `src/core/types/`).
- **UI**: React 18 + Tailwind CSS v3. Do not install heavy component libraries (e.g. MUI, AntD, Chakra) to keep extension bundle size minimal.
- **Icons**: Import all UI icons from `src/components/icons.ts` (`~components/icons`). Never import directly from the top-level `"lucide-react"` barrel (enforced by ESLint `@typescript-eslint/no-restricted-imports`).
- **Styling**: Tailwind CSS utility classes paired with semantic CSS variable tokens defined in `src/style.css`.
- **Package Manager**: PNPM. Always use `pnpm` to install and manage dependencies.

---

## 2. Verification & Testing Rules

When modifying code or refactoring, apply verification steps based on the scope and impact of changes:

1. **Tiny refactor / changes (< 30 lines) OR UI-only edits**:
   - Verification is **not required**. Proceed directly.
2. **Medium refactor / changes (< 1,000 lines)**:
   - Must run and pass:
     - `pnpm lint`
     - `pnpm typecheck`
     - `pnpm test` *(when logic, core, storage, i18n, or interactive UI state changes)*
3. **Large refactor / changes (>= 1,000 lines) OR manifest/build/overlay lifecycle changes**:
   - Must run and pass:
     - `pnpm lint`
     - `pnpm typecheck`
     - `pnpm test`
     - `pnpm build` (and `pnpm test:e2e` for MV3 runtime / overlay / cross-context changes)

---

## 3. Architecture & Code Conventions

### Project & Feature Structure
```text
src/
├── components/                  # Shared UI components (Switch, Slider, SiteRulesManager, AboutView, icons.ts...)
├── core/                        # Shared schemas, storage wrapper, wheelDispatcher, siteRules, i18n, messaging, fab
│   ├── types/                   # Domain-split schemas & defaults (common, features, siteRules, settings)
│   ├── storage.ts
│   ├── siteRules.ts
│   ├── i18n.ts                  # Sync runtime i18n for Content Scripts & Background
│   ├── i18nUi.ts                # Lazy-loaded UI i18n chunk loader for Popup & Options
│   ├── i18nContext.tsx          # Root <I18nProvider> avoiding per-component storage watchers
│   └── wheelDispatcher.ts
├── locales/                     # 9 locale dictionaries split into runtime/ (content/bg) & ui/ (lazy chunks)
│   ├── runtime/
│   ├── ui/
│   ├── en.ts                    # Merged TranslationDict schema source
│   └── mergeDicts.ts
├── features/                    # Modular, domain-driven feature implementations (12 features)
│   ├── <feature-name>/
│   │   ├── logic.ts             # DOM listeners, export activate() / deactivate()
│   │   ├── background.ts        # (Optional) Service worker handler, context menus & commands
│   │   ├── Toggle.tsx           # Switch card & quick toggle UI for popup
│   │   └── SettingsView.tsx     # (Optional) Sub-settings UI view
├── background.ts                # Background service worker entry
├── content.ts                   # Content script entry (Per-Site Rules evaluation + feature lifecycle)
├── popup.tsx                    # Main popup UI
├── options.tsx                  # Dedicated Options dashboard (modules, shortcuts, site rules, danger zone)
└── style.css                    # Tailwind CSS entry & CSS variable tokens
e2e/                             # Playwright MV3 Chromium E2E smoke tests & local HTTP fixtures
```

### Script Isolation & Event Coordination
- **Content Scripts (`content.ts`)**: **Never** import React components, hooks, `~core/i18nUi`, or `lucide-react` runtime code. Only import pure logic from `src/features/*/logic.ts`, `~core/i18n`, and `src/core/*`.
- **Wheel & Shortcut Hygiene**: Wheel-consuming features must register via `src/core/wheelDispatcher.ts` (`capture`/`bubble` phase + priority ordering) rather than attaching standalone `window` wheel listeners. Global extension hotkeys must use `chrome.commands` (`manifest.commands` + `background.ts`) instead of hardcoding `keydown` listeners in `content.ts`.
- **Background Service Worker (`background.ts`)**: No DOM manipulation (`window`, `document`). Only import service worker handlers from `src/features/*/background.ts`. Use `chrome.storage.session` when temporary session state (e.g. active PiP tab/window tracking) must survive worker hibernation.
- **Popup (`popup.tsx`) & Options (`options.tsx`)**: Wrap root views with `<I18nProvider>`, use `useStorage` to bind persistent state, and consume `useI18n()` from `~core/useI18n`.

### Module Interface Contract
Every module running in content scripts (`logic.ts`) **must** adhere to this interface:
```ts
export function activate(): void;
export function deactivate(): void;
```
This guarantees that when a user turns a feature off in the popup, the content script immediately calls `deactivate()` to clean up all event listeners without requiring a page reload.

### Path Alias
Use `~` as the source root alias:
- `~core/storage`
- `~core/types`
- `~components/icons`
- `~features/allow-right-click/logic`
- `~style.css`

### Shared UI Components & Design System (`docs/design-system.md`)
- All reusable UI components in the popup & options must reside in `src/components/`.
- Always use semantic CSS tokens defined in `tailwind.config.js` (`bg-app`, `bg-app-surface`, `bg-app-backdrop`, `text-content-*`, `border-subtle`, `accent-*`, `status-*`).
- Do not hardcode arbitrary hex colors or raw semantic status Tailwind colors (`rose-*`, `emerald-*`, `amber-*`, `sky-*` for alerts/statuses/backdrops) so Dark Mode and Light Mode remain consistent.
- All in-page Shadow DOM overlays **must** initialize through `createShadowHost` (`src/core/shadowHost.ts`) and style elements using `--ba-*` CSS tokens from `src/core/shadowTokens.ts` (never duplicate `attachShadow` + local color palettes or hardcoded `z-index` literals).

---

## 4. State Management Rules

The state management follows a strict 2-tier model:

### Tier 1: Persistent State — `@plasmohq/storage`
- Used for all settings that need to persist and synchronize across **Popup ↔ Content Scripts ↔ Background Service Worker**.
- Default storage key: `"browse_assist_settings"`.
- All schemas and default values (`DEFAULT_SETTINGS`) must be defined in `src/core/types/`.
- **In React (Popup / Options)**: Use the `useStorage` hook from `@plasmohq/storage/hook` at root/settings boundaries; share cross-tree state like i18n via React Context (`I18nProvider`) rather than duplicating `useStorage` watchers in leaf components.
- **In Content Script & Background**: Use the `Storage` instance from `@plasmohq/storage` and listen via `watch()`. For ephemeral Service Worker state across hibernation, use `chrome.storage.session`.

### Tier 2: Local UI State — React `useState` / `useReducer`
- Reserved for temporary local UI states only (e.g. active tab, hover states, animation states, toast notifications).
- **Do not use Zustand / Redux / Jotai** to avoid unnecessary bloat and fragmented sources of truth.

---

## 5. Skills & Runbooks

When performing specific workflows, refer to the skills in `.agents/skills/`:
- `.agents/skills/add-feature/SKILL.md`: Standard procedure for introducing a new feature.
- `.agents/skills/debug-extension/SKILL.md`: Comprehensive debugging guide for Chrome MV3 extensions.
- `.agents/skills/plasmo-storage-patterns/SKILL.md`: Code patterns for `@plasmohq/storage` across contexts.
- `.agents/skills/ui-components/SKILL.md`: Guidelines for creating and using UI components adhering to design tokens.
