# Browse Assist — Design System & UI Language

This document is the **Single Source of Truth** for the Browse Assist design language across both execution surfaces:
1. **Extension UI (`src/popup.tsx`, `src/options.tsx`, `src/components/*`)**: React 18 + Tailwind CSS v3 + CSS Custom Properties (`src/style.css`, `tailwind.config.js`).
2. **In-Page Overlays (`src/core/*`, `src/features/*/logic.ts`)**: Isolated Shadow DOM hosts created via `src/core/shadowHost.ts` and styled with `--ba-*` CSS tokens (`src/core/shadowTokens.ts`).

---

## 1. Design Philosophy: "PowerToys for Web Browsing"

Browse Assist draws inspiration from Microsoft PowerToys:
- **Compact & High-Density**: Purpose-built panels (`360–400px` popup width) with tight `6–12px` spacing and zero decorative bloat.
- **Native-Speed Responsiveness**: Micro-interactions use fast, crisp transitions (`120ms–220ms`, `cubic-bezier(0.16, 1, 0.3, 1)`).
- **Theme-First Contrast**: Every surface, border, and status color adapts cleanly between **Dark Theme** (Slate-900 base) and **Light Theme** (Slate-50 base), targeting WCAG AA readability.
- **Strict Isolation**: In-page overlays never leak styles into host web pages and never rely on host CSS.

---

## 2. Unified Token Map (Extension UI ↔ Shadow DOM)

```mermaid
flowchart LR
    DS["docs/design-system.md\nDesign Language Spec"] --> CSS["src/style.css + tailwind.config.js\nExtension UI"]
    DS --> SH["src/core/shadowTokens.ts + shadowHost.ts\nIn-Page Shadow DOM"]
    CSS --> UI["Popup & Options Views"]
    SH --> AD["Adaptive Overlays\ndata-ba-theme='dark|light'"]
    SH --> DL["Dark-Locked HUDs\nDefault :host Dark Tokens"]
```

### 2.1 Surface & Background Tokens

| Purpose | CSS Variable (`src/style.css`) | Tailwind Utility | Shadow DOM Token (`--ba-*`) | Dark / Light Value |
| :--- | :--- | :--- | :--- | :--- |
| **Root Canvas** | `--bg-app` | `bg-app` | `--ba-surface-app` | `#0f172a` / `#f8fafc` |
| **Sticky Header** | `--bg-header` | `bg-app-header` | — | `rgba(15, 23, 42, 0.96)` / `rgba(255, 255, 255, 0.96)` |
| **Card / Tile** | `--bg-surface` | `bg-app-surface` | `--ba-surface-subtle` | `rgba(30, 41, 59, 0.4)` / `rgba(241, 245, 249, 0.8)` |
| **Card Hover** | `--bg-surface-hover` | `bg-app-surface-hover` | `--ba-surface-hover` | `rgba(30, 41, 59, 0.7)` / `rgba(226, 232, 240, 0.9)` |
| **Elevated / Menu** | `--bg-elevated` | `bg-app-elevated` | `--ba-surface-elevated` | `#1e293b` / `#ffffff` |
| **Glass Surface** | `--bg-glass` | `bg-app-glass` | `--ba-surface-glass` | `rgba(15, 23, 42, 0.92)` / `rgba(255, 255, 255, 0.95)` |
| **Modal Backdrop** | `--bg-backdrop` | `bg-app-backdrop` | `--ba-backdrop` | `rgba(0, 0, 0, 0.6)` / `rgba(15, 23, 42, 0.45)` |

### 2.2 Border & Divider Tokens

| Purpose | CSS Variable | Tailwind Utility | Shadow DOM Token | Dark / Light Value |
| :--- | :--- | :--- | :--- | :--- |
| **Subtle Border** | `--border-subtle` | `border-border-subtle` | `--ba-border-subtle` | `rgba(51, 65, 85, 0.5)` / `rgba(203, 213, 225, 0.8)` |
| **Glass Rim Border** | — | — | `--ba-border` | `rgba(255, 255, 255, 0.14)` / `rgba(15, 23, 42, 0.12)` |
| **Section Divider** | `--border-divider` | `border-border-divider` | `--ba-border-divider` | `rgba(30, 41, 59, 0.8)` / `rgba(226, 232, 240, 0.9)` |
| **Focus / Active Rim** | `--border-focus` | `border-border-focus` | `--ba-border-focus` | `rgba(99, 102, 241, 0.5)` |

### 2.3 Text & Typography Tokens

| Purpose | CSS Variable | Tailwind Utility | Shadow DOM Token | Dark / Light Value |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Text** | `--text-primary` | `text-content-primary` | `--ba-text-primary` | `#f8fafc` / `#0f172a` |
| **Secondary Text** | `--text-secondary` | `text-content-secondary` | `--ba-text-secondary` | `#cbd5e1` / `#334155` |
| **Muted Text** | `--text-muted` | `text-content-muted` | `--ba-text-muted` | `#94a3b8` / `#64748b` |
| **Faint Text** | `--text-faint` | `text-content-faint` | `--ba-text-faint` | `#64748b` / `#94a3b8` |

### 2.4 Brand Accent Tokens (Indigo)

| Purpose | CSS Variable | Tailwind Utility | Shadow DOM Token | Dark / Light Value |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Accent** | `--accent-primary` | `bg-accent`, `text-accent` | `--ba-accent` | `#6366f1` / `#4f46e5` |
| **Soft Highlight** | — | — | `--ba-accent-soft` | `#818cf8` / `#4f46e5` |
| **Hover Accent** | `--accent-hover` | `bg-accent-hover` | `--ba-accent-hover` | `#4f46e5` / `#4338ca` |
| **Subtle Tint** | `--accent-subtle` | `bg-accent-subtle` | `--ba-accent-subtle` | `rgba(99, 102, 241, 0.15)` / `rgba(79, 70, 229, 0.1)` |
| **Glow / Ring** | `--accent-glow` | `shadow-accent-glow` | `--ba-accent-border` | `rgba(99, 102, 241, 0.25)` (`border`: `0.35`) |

### 2.5 Semantic Status Tokens

Never use raw Tailwind `rose-*`, `emerald-*`, `amber-*`, or `sky-*` for status badges, alerts, destructive actions, or validation states. Use `status-*` tokens:

| Intent | Tailwind Utilities | Shadow DOM Tokens |
| :--- | :--- | :--- |
| **Danger / Destructive** | `text-status-danger`, `bg-status-danger`, `bg-status-danger-hover`, `bg-status-danger-subtle`, `border-status-danger-border` | `--ba-danger`, `--ba-danger-subtle`, `--ba-danger-border`, `--ba-danger-text` |
| **Success / Active** | `text-status-success`, `bg-status-success-subtle`, `border-status-success-border` | `--ba-success`, `--ba-success-subtle`, `--ba-success-border`, `--ba-success-text` |
| **Warning / Paused** | `text-status-warning`, `bg-status-warning-subtle`, `border-status-warning-border` | `--ba-warning`, `--ba-warning-subtle`, `--ba-warning-border`, `--ba-warning-text` |
| **Info / Shortcut** | `text-status-info`, `bg-status-info-subtle`, `border-status-info-border` | `--ba-info`, `--ba-info-subtle`, `--ba-info-border`, `--ba-info-text` |

### 2.6 Feature Identity Icon Palette (Allowed Exception)

Decorative icons inside feature `Toggle.tsx` cards and `SettingsView.tsx` sub-headers use distinct accent colors (`indigo-400`, `sky-400`, `cyan-400`, `emerald-400`, `amber-400`, `violet-400`, `rose-400`) solely to give each tool a visual identity. Neutral UI icons (e.g., navigation, Git branch, external links) must use `text-content-secondary` or `text-content-muted` so they remain legible in Light Mode.

---

## 3. Typography, Geometry, Elevation & Layering

### 3.1 Font Stack
- **UI Sans (`--ba-font-sans` / `font-sans`)**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Monospace (`--ba-font-mono` / `font-mono`)**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`

### 3.2 Radii & Blur
- **Radii**: `sm: 6px`, `md: 8px`, `lg: 12px`, `xl: 16px`, `pill: 9999px` (`--ba-radius-*`).
- **Glass Backdrop Blur**: `sm: blur(10px)`, `md: blur(12px)`, `lg: blur(16px) saturate(160%)` (`--ba-blur-*`).

### 3.3 Z-Index Overlay Tiers (`OVERLAY_Z_INDEX`)
Defined centrally in `src/core/shadowTokens.ts`:
- `fab` (`2147483645`): Floating edge buttons (`Quick Scroll`, `PiP Hover Button`).
- `panel` (`2147483646`): Floating inspection/preview panels & video OSD (`Image Hover Preview`, `Video Wheel OSD`, `FAB Reposition`).
- `hud` (`2147483647`): Top-priority transient & interactive overlays (`Toast`, `Quick Hub`, `FAB Context Menu`, `Color Picker`, `Element Toys`, `Super Drag`).

---

## 4. In-Page Shadow DOM Overlay Policy

All injected in-page UI must be created via `createShadowHost(id, options)` in `src/core/shadowHost.ts`, which injects `SHADOW_BASE_CSS` automatically:

| Overlay | Theme Mode | Host Isolation |
| :--- | :--- | :--- |
| **Content Toast** (`src/core/toast.ts`) | **Adaptive** (`detectPageTheme` + `applyShadowTheme`) | `open` |
| **FAB Context Menu** (`src/core/fab/contextMenu.ts`) | **Adaptive** (`detectPageTheme` + `theme` option) | `open` |
| **Quick Hub** (`src/features/quick-hub/`) | **Adaptive** (`detectPageTheme` + `observePageTheme`) | `closed` |
| **Quick Scroll** (`src/features/quick-scroll/`) | **Adaptive** (`detectPageTheme` + `applyShadowTheme`) | `closed` |
| **Image Hover Preview** (`src/features/image-hover-preview/previewCard.ts`) | **Adaptive** (`detectPageTheme` + `applyShadowTheme`) | `closed` |
| **Color Picker Modal** (`src/features/color-picker/logic.ts`) | **Adaptive** (`detectPageTheme`) | `closed` |
| **Video Wheel OSD** (`src/features/video-wheel-control/osd.ts`) | **Dark-Locked HUD** (high-contrast over video) | `open` |
| **PiP Hover Button** (`src/features/picture-in-picture/logic.ts`) | **Dark-Locked HUD** (high-contrast over video) | `open` |
| **Element Toys Overlay & Toolbar** (`src/features/element-toys/`) | **Dark-Locked HUD** (uses `--ba-*` Slate tokens) | `open` |
| **Super Drag Indicator & Radial** (`src/features/super-drag/indicator.ts`) | **Dark-Locked HUD** (uses `--ba-*` + `RADIAL_THEME_PALETTE`) | `open` |
| **FAB Reposition Hint** (`src/core/fab/reposition.ts`) | **Dark-Locked HUD** (uses `--ba-*` Slate + Indigo) | `open` |

---

## 5. Shared Extension UI Components (`src/components/`)

| Component | Purpose |
| :--- | :--- |
| `ToggleSwitch` / `Switch` | Feature activation cards & compact toggle switches (with Site Excluded warning state) |
| `SettingToggleRow` | Standard sub-setting row with icon, title, description, and `Switch` |
| `Slider` | Numeric range control with unit readout and live updates |
| `SegmentedTabs` | Multi-option pill selector with optional active/warning indicator dot |
| `SelectDropdown` | Accessible custom dropdown anchored to elevated surface |
| `GridPicker` / `EdgePositionPicker` | Spatial matrix & edge placement selectors (`Quick Scroll`, `Quick Hub`) |
| `SubSettingsLayout` | Standard wrapper for feature settings sub-views (`onBack` + header + content) |
| `ShortcutBadge` | Displays `chrome.commands` key combinations using `.badge-kbd` |
| `GlobalDialogHost` | Unified alert/help modal host across popup views |
| `SortableVisibilityList` | Drag/reorder visibility list for `Quick Hub` actions |
| `SiteRulesManager` | Per-site wildcard exclusion & per-feature override editor |
| `PreferencesSettingsView` / `AboutView` | Extension theme/language preferences & version/permissions view |
