/**
 * ColorPick Eyedropper - Content Script Logic
 * Launches native window.EyeDropper, parses the picked color, copies it,
 * adds to persistent color history, and displays a floating color palette modal.
 */

import { escapeHtml } from "~core/escapeHtml"
import { t } from "~core/i18n"
import { copyToClipboard } from "~core/linkUtils"
import { MESSAGE_TYPES } from "~core/messaging"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { extensionStorage } from "~core/storage"
import { detectPageTheme } from "~core/themeDetect"
import { showContentToast } from "~core/toast"
import {
  DEFAULT_COLOR_PICKER_CONFIG,
  STORAGE_KEYS,
  type ColorHistoryItem,
  type ColorPickerConfig
} from "~core/types"

import { getColorValueByFormat, parseColor } from "./colorUtils"

let isActive = false
let currentConfig: ColorPickerConfig = { ...DEFAULT_COLOR_PICKER_CONFIG }

// DOM elements for Floating Color Palette Modal
let hostElement: HTMLDivElement | null = null
let shadowRoot: ShadowRoot | null = null
let autoDismissTimeout: number | null = null

// SVG Icons
const EYE_DROPPER_ICON_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>`
const COPY_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`
const CHECK_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--ba-success)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
const CLOSE_ICON_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`

/**
 * Saves a new color into persistent color history (capped at 20 items).
 */
async function saveToColorHistory(item: ColorHistoryItem): Promise<void> {
  try {
    const existing =
      (await extensionStorage.get<ColorHistoryItem[]>(
        STORAGE_KEYS.COLOR_HISTORY
      )) || []
    // Prepend and filter duplicates
    const filtered = existing.filter((c) => c.hex !== item.hex)
    const updated = [item, ...filtered].slice(0, 20)
    await extensionStorage.set(STORAGE_KEYS.COLOR_HISTORY, updated)
  } catch {
    // Ignore storage update errors
  }
}

/**
 * Destroys the floating palette modal.
 */
function hidePaletteModal(): void {
  if (autoDismissTimeout !== null) {
    window.clearTimeout(autoDismissTimeout)
    autoDismissTimeout = null
  }
  if (hostElement && hostElement.parentNode) {
    hostElement.parentNode.removeChild(hostElement)
  }
  hostElement = null
  shadowRoot = null
}

/**
 * Injects and renders the floating Color Palette Modal inside a closed Shadow DOM.
 */
function showPaletteModal(color: ColorHistoryItem): void {
  hidePaletteModal()

  if (typeof document === "undefined" || !document.documentElement) return

  const theme = detectPageTheme("system")
  const { host, shadow } = createShadowHost("browse-assist-color-palette-host", {
    mode: "closed",
    theme,
    zIndex: OVERLAY_Z_INDEX.hud,
    hostCssText: `
      all: initial;
      position: fixed;
      z-index: ${OVERLAY_Z_INDEX.hud};
      bottom: 24px;
      right: 24px;
      pointer-events: auto;
    `
  })
  hostElement = host
  shadowRoot = shadow

  const style = document.createElement("style")
  style.textContent = `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: var(--ba-font-sans);
    }
    .palette-card {
      width: 270px;
      background: var(--ba-surface-glass);
      border: 1px solid var(--ba-border);
      border-radius: var(--ba-radius-xl);
      padding: 14px;
      color: var(--ba-text-primary);
      box-shadow: var(--ba-shadow-lg);
      backdrop-filter: var(--ba-blur-lg);
      -webkit-backdrop-filter: var(--ba-blur-lg);
      animation: slideIn 0.22s var(--ba-ease-out);
    }
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .title-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .swatch {
      width: 28px;
      height: 28px;
      border-radius: var(--ba-radius-md);
      border: 2px solid var(--ba-border);
      box-shadow: var(--ba-shadow-sm);
      flex-shrink: 0;
    }
    .title-text {
      display: flex;
      flex-direction: column;
    }
    .title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: var(--ba-text-primary);
    }
    .subtitle {
      font-size: 10px;
      color: var(--ba-text-muted);
    }
    .close-btn {
      background: transparent;
      border: none;
      color: var(--ba-text-muted);
      cursor: pointer;
      padding: 4px;
      border-radius: var(--ba-radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }
    .close-btn:hover {
      background: var(--ba-surface-hover);
      color: var(--ba-text-primary);
    }
    .values-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .value-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      background: var(--ba-surface-subtle);
      border: 1px solid var(--ba-border-subtle);
      border-radius: var(--ba-radius-md);
      transition: all 0.15s ease;
    }
    .value-row:hover {
      background: var(--ba-surface-hover);
      border-color: var(--ba-border);
    }
    .format-label {
      font-size: 10px;
      font-weight: 700;
      color: var(--ba-accent-soft);
      letter-spacing: 0.04em;
      width: 32px;
    }
    .format-value {
      font-family: var(--ba-font-mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--ba-text-primary);
      flex: 1;
      text-align: left;
      margin-left: 6px;
    }
    .copy-btn {
      background: transparent;
      border: none;
      color: var(--ba-text-muted);
      cursor: pointer;
      padding: 4px 6px;
      border-radius: var(--ba-radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }
    .copy-btn:hover {
      background: var(--ba-accent-subtle);
      color: var(--ba-accent-text);
    }
  `

  const card = document.createElement("div")
  card.className = "palette-card"

  card.innerHTML = `
    <div class="header">
      <div class="title-row">
        <div class="swatch" style="background-color: ${color.hex}"></div>
        <div class="title-text">
          <span class="title">${color.hex}</span>
          <span class="subtitle">${escapeHtml(t("features.colorPicker.logic.palette.pickedColor"))}</span>
        </div>
      </div>
      <button class="close-btn" id="btn-close" title="${escapeHtml(t("features.colorPicker.logic.palette.close"))}">${CLOSE_ICON_SVG}</button>
    </div>

    <div class="values-list">
      <!-- HEX -->
      <div class="value-row">
        <span class="format-label">HEX</span>
        <span class="format-value">${color.hex}</span>
        <button class="copy-btn" data-val="${color.hex}" title="${escapeHtml(t("features.colorPicker.logic.palette.copyHex"))}">${COPY_ICON_SVG}</button>
      </div>

      <!-- RGB -->
      <div class="value-row">
        <span class="format-label">RGB</span>
        <span class="format-value">${color.rgb}</span>
        <button class="copy-btn" data-val="${color.rgb}" title="${escapeHtml(t("features.colorPicker.logic.palette.copyRgb"))}">${COPY_ICON_SVG}</button>
      </div>

      <!-- HSL -->
      <div class="value-row">
        <span class="format-label">HSL</span>
        <span class="format-value">${color.hsl}</span>
        <button class="copy-btn" data-val="${color.hsl}" title="${escapeHtml(t("features.colorPicker.logic.palette.copyHsl"))}">${COPY_ICON_SVG}</button>
      </div>
    </div>
  `

  shadowRoot.appendChild(style)
  shadowRoot.appendChild(card)

  // Wire close button
  const closeBtn = card.querySelector("#btn-close")
  closeBtn?.addEventListener("click", () => hidePaletteModal())

  // Wire copy buttons
  const copyButtons = card.querySelectorAll<HTMLButtonElement>(".copy-btn")
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-val")
      if (!val) return
      await copyToClipboard(val)

      // Quick visual feedback on button
      btn.innerHTML = CHECK_ICON_SVG
      setTimeout(() => {
        btn.innerHTML = COPY_ICON_SVG
      }, 1200)

      if (currentConfig.showToast) {
        showContentToast({
          message: t("features.colorPicker.logic.copiedColor"),
          detail: val,
          type: "success",
          iconSvg: EYE_DROPPER_ICON_SVG,
          duration: 1400
        })
      }
    })
  })

  // Auto dismiss after 10 seconds of inactivity if not interacted
  autoDismissTimeout = window.setTimeout(() => {
    hidePaletteModal()
  }, 10000)
}

/**
 * Triggers the native window.EyeDropper picker.
 */
export async function pickColor(): Promise<void> {
  // Check if browser supports EyeDropper
  if (typeof window === "undefined" || !("EyeDropper" in window)) {
    if (currentConfig.showToast) {
      showContentToast({
        message: t("features.colorPicker.logic.notSupported"),
        type: "error",
        duration: 2500
      })
    }
    return
  }

  try {
    // Type definition for EyeDropper API
    const EyeDropperClass = (
      window as unknown as {
        EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> }
      }
    ).EyeDropper
    const eyeDropper = new EyeDropperClass()
    const result = await eyeDropper.open()

    if (result?.sRGBHex) {
      const colorItem = parseColor(result.sRGBHex)

      // 1. Save to persistent history
      await saveToColorHistory(colorItem)

      // 2. Auto-copy to clipboard if configured
      if (currentConfig.autoCopy) {
        const copyVal = getColorValueByFormat(
          colorItem,
          currentConfig.defaultFormat
        )
        await copyToClipboard(copyVal)
      }

      const shouldShowPalette = currentConfig.showPaletteModal ?? true

      // 3. Show feedback toast (only when Floating Palette is disabled to avoid overlapping feedback)
      if (currentConfig.showToast && !shouldShowPalette) {
        const copyVal = getColorValueByFormat(
          colorItem,
          currentConfig.defaultFormat
        )
        showContentToast({
          message: currentConfig.autoCopy
            ? t("features.colorPicker.logic.pickedAndCopied")
            : t("features.colorPicker.logic.picked"),
          detail: copyVal,
          type: "success",
          iconSvg: EYE_DROPPER_ICON_SVG,
          position: "bottom-right",
          duration: 1800
        })
      }

      // 4. Show floating palette modal with all formats if enabled
      if (shouldShowPalette) {
        showPaletteModal(colorItem)
      }
    }
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string }
    // AbortError is thrown when user presses Escape or cancels
    if (error?.name !== "AbortError") {
      console.warn("Browse Assist Color Picker error:", err)
      if (currentConfig.showToast) {
        showContentToast({
          message: t("features.colorPicker.logic.couldNotOpen"),
          detail:
            error?.message || t("features.colorPicker.logic.permissionRequired"),
          type: "error",
          duration: 2500
        })
      }
    }
  }
}

/**
 * Runtime message listener to receive picker triggers from background/popup.
 */
function onRuntimeMessage(
  message: { action?: string; type?: string },
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): boolean | void {
  const msgType = message?.type || message?.action

  if (msgType === MESSAGE_TYPES.TRIGGER_COLOR_PICKER) {
    pickColor().then(() => sendResponse({ success: true }))
    return true
  }
}

/**
 * Updates runtime Color Picker config.
 */
export function updateColorPickerConfig(
  config?: Partial<ColorPickerConfig>
): void {
  if (!config) return
  currentConfig = { ...currentConfig, ...config }
}

/**
 * Activates the ColorPick Eyedropper content script listeners.
 */
export function activate(config?: ColorPickerConfig): void {
  if (config) {
    updateColorPickerConfig(config)
  }

  if (isActive || typeof window === "undefined") return
  isActive = true

  chrome.runtime.onMessage.addListener(onRuntimeMessage)
}

/**
 * Deactivates ColorPick Eyedropper and cleans up any active modals.
 */
export function deactivate(): void {
  if (!isActive) return
  isActive = false

  chrome.runtime.onMessage.removeListener(onRuntimeMessage)
  hidePaletteModal()
}
