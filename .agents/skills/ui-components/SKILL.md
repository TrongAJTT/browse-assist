---
name: ui-components
description: Design, implementation, and reuse guidelines for Browse Assist Popup/Options UI components and Shadow DOM overlays following the unified Design System.
---

# UI Components & Design System Runbook

Browse Assist follows the **PowerToys for Web Browsing** design language documented in `docs/design-system.md`: compact, crisp, WCAG AA legible across Dark & Light themes, and unified across Extension UI (Tailwind) and In-Page Overlays (Shadow DOM `--ba-*` tokens).

---

## 1. Design Tokens & Color System (Extension UI)

**Never hardcode hex colors or raw status colors** (`#1e293b`, `#fff`, `text-slate-200`, `bg-rose-500/10`, `bg-black/60`...) for statuses, modals, or neutral UI chrome. Always use semantic Tailwind classes mapped to CSS variables in `src/style.css` and `tailwind.config.js`:

### Surface, Border, Text & Accent Tokens

| Purpose | Tailwind Class | Meaning (Dark / Light) |
| :--- | :--- | :--- |
| **App Root Background** | `bg-app` | Slate-900 / Slate-50 |
| **Sticky Header Background** | `bg-app-header` | Translucent Slate-900 / White |
| **Card / Tile Background** | `bg-app-surface` | Slate-800/40 / Slate-100/80 |
| **Card Hover Background** | `bg-app-surface-hover` | Slate-800/70 / Slate-200/90 |
| **Elevated Surface (Menus, Kbd)** | `bg-app-elevated` | Slate-800 / White |
| **Modal Backdrop** | `bg-app-backdrop` | Black/60 / Slate-900/45 |
| **Primary Text (Headings)** | `text-content-primary` | Slate-50 / Slate-900 |
| **Secondary Text (Titles, Chrome Icons)** | `text-content-secondary` | Slate-300 / Slate-700 |
| **Muted Text (Descriptions)** | `text-content-muted` | Slate-400 / Slate-500 |
| **Faint Text (Hints, Arrows)** | `text-content-faint` | Slate-500 / Slate-400 |
| **Subtle Border** | `border-border-subtle` | Slate-700/50 / Slate-300 |
| **Divider Border** | `border-border-divider` | Slate-800/80 / Slate-200 |
| **Accent Primary** | `bg-accent`, `text-accent` | Indigo-500 / Indigo-600 |
| **Accent Subtle & Glow** | `bg-accent-subtle`, `shadow-accent-glow` | Soft translucent indigo |

### Semantic Status Tokens

| Intent | Tailwind Utilities |
| :--- | :--- |
| **Danger / Destructive / Error** | `text-status-danger`, `bg-status-danger`, `bg-status-danger-hover`, `bg-status-danger-subtle`, `border-status-danger-border` |
| **Success / Verified / Enabled** | `text-status-success`, `bg-status-success-subtle`, `border-status-success-border` |
| **Warning / Paused / Excluded** | `text-status-warning`, `bg-status-warning-subtle`, `border-status-warning-border` |
| **Info / Shortcut / Help** | `text-status-info`, `bg-status-info-subtle`, `border-status-info-border` |

*(Exception: Decorative feature icons inside `Toggle.tsx` / `SettingsView.tsx` may use the Feature Identity Icon Palette for visual differentiation.)*

---

## 2. Shared Component Library (`src/components/`)

Always reuse existing primitives in `src/components/` before creating new UI controls:

1. **`Switch` (`src/components/Switch.tsx`)**: Compact accessible switch (`checked`, `onChange`, `disabled?`).
2. **`ToggleSwitch` (`src/components/ToggleSwitch.tsx`)**: Feature toggle card supporting icon, badge, hotkey hint, settings gear trigger, and Site Excluded warning state.
3. **`SettingToggleRow` (`src/components/SettingToggleRow.tsx`)**: Standardized sub-setting toggle row used inside feature `SettingsView.tsx`.
4. **`SubSettingsLayout` (`src/components/SubSettingsLayout.tsx`)**: Standard wrapper for feature settings views (`onBack`, title, optional header action).
5. **`Slider` (`src/components/Slider.tsx`)**: Range slider with live value readout and unit formatting.
6. **`SegmentedTabs` (`src/components/SegmentedTabs.tsx`)**: Pill-based multi-choice segmented control with optional badge dots.
7. **`SelectDropdown` (`src/components/SelectDropdown.tsx`)**: Theme-aware custom dropdown menu.
8. **`GridPicker` (`src/components/GridPicker.tsx`)** & **`EdgePositionPicker` (`src/components/EdgePositionPicker.tsx`)**: Matrix and continuous edge-placement selectors.
9. **`ShortcutBadge` (`src/components/ShortcutBadge.tsx`)**: Displays `chrome.commands` keycaps using `.badge-kbd`.
10. **`GlobalDialogHost` (`src/components/GlobalDialogHost.tsx`)**: Centralized dialog/help modal renderer.
11. **`SortableVisibilityList` (`src/components/SortableVisibilityList.tsx`)**: Drag-reorderable list for Quick Hub actions.
12. **`SiteRulesManager` (`src/components/SiteRulesManager.tsx`)**: Per-site exclusion & per-feature override UI.

---

## 3. In-Page Shadow DOM Overlay Guidelines

Content scripts **never** import React or `src/style.css`. Instead:
1. Create every overlay host via `createShadowHost(id, { zIndex, mode, theme })` in `src/core/shadowHost.ts`.
2. Use z-index tiers from `OVERLAY_Z_INDEX` (`fab`, `panel`, `hud`) in `src/core/shadowTokens.ts`.
3. Style overlay elements using the injected `--ba-*` CSS variables (`--ba-surface-glass`, `--ba-surface-elevated`, `--ba-border`, `--ba-text-primary`, `--ba-accent`, `--ba-danger`, etc.).
4. For adaptive overlays (`Toast`, `Quick Hub`, `Quick Scroll`, `FAB Context Menu`, `Image Hover Preview`, `Color Picker`), determine theme via `detectPageTheme` (`src/core/themeDetect.ts`) and switch via `applyShadowTheme(host, theme)`.

---

## 4. Rules for Creating New Components

1. **TypeScript Interface**: Declare explicit Props interfaces with concise JSDoc comments.
2. **Icons (`~components/icons`)**: Always import icons from `~components/icons` (add new `lucide-react/icons/<kebab-name>` re-exports there if missing). Direct imports from `"lucide-react"` are blocked by ESLint (`@typescript-eslint/no-restricted-imports`) to keep Parcel UI bundles tree-shaken.
3. **Accessibility & i18n**: Consume `useI18n()` from `~core/useI18n` (backed by root `<I18nProvider>`) for all JSX copy (`i18next/no-literal-string`), semantic HTML, and `aria-label` attributes. Place UI-only copy in `src/locales/ui/*`.
4. **Popup Frame Constraints**: Popup width is compact (`360px - 400px`) with max height `600px`. Avoid horizontal overflow or heavy external UI dependencies.
