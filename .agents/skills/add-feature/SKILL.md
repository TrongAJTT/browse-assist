---
name: add-feature
description: >-
  Standard workflow for adding a new feature to the Browse Assist extension,
  including creating feature folders, declaring types, implementing content/background logic, building toggle UI, and registering with orchestrators.
---

# Guide to Adding a New Feature

Every feature in Browse Assist follows a **Feature-First** architecture: completely decoupled, modular, and dynamically toggleable at runtime.

## Workflow Steps

### Step 1: Declare Schemas, Icons, Locales & Catalog Metadata
1. **`src/core/types/common.ts` & `src/core/types/features.ts` & `src/core/types/settings.ts`** *(barrel re-exported via `~core/types`)*:
   - Add the new feature key to `FeatureKey` in `src/core/types/common.ts`:
     ```ts
     export type FeatureKey =
       | "allowRightClick"
       | "contextMenuActions"
       | "superDrag"
       | "yourNewFeature"; // <--- Add here
     ```
   - Declare sub-configuration interface & defaults in `src/core/types/features.ts`.
   - Wire the feature enabled flag, sub-config property, and `DEFAULT_FEATURE_LAYOUT_CONFIG` order in `src/core/types/settings.ts`.
2. **Icons (`src/components/icons.ts`)**:
   - Export any new Lucide icon via deep import (`export { default as MyIcon } from "lucide-react/icons/my-icon"`). Never import directly from `"lucide-react"`.
3. **Localized Strings (`src/locales/runtime/*` & `src/locales/ui/*`)**:
   - Place lightweight keys used by content/background scripts in `src/locales/runtime/<lang>.ts` and Popup/Options copy in `src/locales/ui/<lang>.ts` across all 9 locales with zero key overlap.
4. **Feature Catalog (`src/core/featureCatalog.tsx`)**:
   - Register display category, icon from `~components/icons`, accent color class, and `getLocalizedFeatureMeta` entry.

### Step 2: Create Feature Directory
Create directory `src/features/<feature-name>/`:

#### Case A: Web Page / DOM Intervention (`logic.ts`)
Create `src/features/<feature-name>/logic.ts`:
```ts
let isActive = false;

function handleEvent(e: Event) {
  // Event handling logic
}

export function activate(): void {
  if (isActive) return;
  isActive = true;
  window.addEventListener("event", handleEvent, { capture: true });
}

export function deactivate(): void {
  if (!isActive) return;
  isActive = false;
  window.removeEventListener("event", handleEvent, { capture: true });
}
```
*Rules for Content Scripts:*
- Always remove all event listeners, timers, and injected overlays in `deactivate()`.
- If rendering an in-page overlay, initialize via `createShadowHost` (`~core/shadowHost`) and `--ba-*` tokens (`~core/shadowTokens`) rather than inline `attachShadow`.
- If handling `wheel` events, register via `registerWheelSubscriber` (`~core/wheelDispatcher`) instead of standalone `window.addEventListener("wheel", ...)`.
- Import translations only from `~core/i18n` (never `~core/i18nUi` or `~components/icons`).

#### Case B: Service Worker Operations (`background.ts`)
Create `src/features/<feature-name>/background.ts`:
```ts
export function initBackground(): void {
  // Register context menus, chrome.commands, or runtime listeners
}
```
*Note: Persist ephemeral session tracking across worker hibernation in `chrome.storage.session`.*

### Step 3: Create Toggle & Settings UI Components
Create `src/features/<feature-name>/Toggle.tsx` (and optional `SettingsView.tsx`):
- Use `useI18n()` from `~core/useI18n` (provided by root `<I18nProvider>`), semantic Tailwind tokens (`docs/design-system.md`), and shared components from `src/components/` (`ToggleSwitch`, `SubSettingsLayout`, `SettingToggleRow`, `Slider`, `SelectDropdown`).

### Step 4: Register into Orchestrators

1. **Content Script (`src/content.ts`)**:
   - Import `activate` / `deactivate` and wire into `applySettings()` using `reconcileFeature()` so Per-Site Rules and live setting updates toggle cleanly without full teardown.
2. **Background (`src/background.ts`)** *(if applicable)*:
   - Import at top of file and invoke `initBackground()` during extension initialization.
3. **Popup & Options Views (`src/popup.tsx`, `src/components/popup/PopupViewRouter.tsx`, `src/components/options/FeatureModulesList.tsx`)**:
   - Render `<YourFeatureToggle />` and wire optional sub-settings routing.

### Step 5: Tests & Verification
1. Add Vitest unit/integration tests under `src/features/<feature-name>/__tests__/` (covering `logic.ts`, `background.ts`, and interactive `SettingsView.tsx` where applicable).
2. Run verification commands per `AGENTS.md`:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm test`
   - `pnpm build` (and `pnpm test:e2e:build` when modifying overlays, cross-context sync, or manifest behavior).
