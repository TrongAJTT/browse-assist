/**
 * Super Drag - Floating Badge Indicator Renderer
 */

import { escapeHtml } from "~core/escapeHtml"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { DEFAULT_SUPER_DRAG_CONFIG, type SuperDragConfig } from "~core/types"
import type { BadgeTheme } from "../types"
import { ensureSuperDragShadow } from "./host"

let indicatorElement: HTMLDivElement | null = null
let indicatorTimeoutId: number | null = null
let lastBadgeRenderKey: string | null = null

function getOrCreateIndicator(): HTMLDivElement {
  const shadow = ensureSuperDragShadow()
  if (!indicatorElement || !shadow.contains(indicatorElement)) {
    indicatorElement = document.createElement("div")
    indicatorElement.id = "browse-assist-drag-indicator"
    indicatorElement.style.cssText = `
      position: fixed;
      z-index: ${OVERLAY_Z_INDEX.hud};
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-surface-app);
      color: var(--ba-text-primary);
      font-family: var(--ba-font-sans);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.02em;
      border: 1px solid var(--ba-border-subtle);
      box-shadow: var(--ba-shadow-md);
      backdrop-filter: var(--ba-blur-sm);
      pointer-events: none;
      user-select: none;
      opacity: 0;
      transform: translate3d(-50%, -100%, 0) scale(0.92);
      transition: opacity 0.15s ease-out, transform 0.15s var(--ba-ease-out), background-color 0.2s ease;
      white-space: nowrap;
    `
    shadow.appendChild(indicatorElement)
    lastBadgeRenderKey = null
  }
  return indicatorElement
}

function getBadgeBorderColor(badgeTheme: BadgeTheme): string {
  switch (badgeTheme) {
    case "emerald":
      return "rgba(52, 211, 153, 0.4)"
    case "amber":
      return "rgba(251, 191, 36, 0.4)"
    case "sky":
      return "rgba(56, 189, 248, 0.4)"
    case "violet":
      return "rgba(167, 139, 250, 0.4)"
    case "indigo":
    default:
      return "rgba(129, 140, 248, 0.4)"
  }
}

/**
 * Updates or shows the live floating drag badge at the cursor.
 * Memoizes innerHTML updates so high-frequency dragover events only reposition.
 */
export function updateBadgeIndicator(
  clientX: number,
  clientY: number,
  text: string,
  iconSvg: string,
  config: SuperDragConfig,
  badgeTheme: BadgeTheme = "indigo"
): void {
  const el = getOrCreateIndicator()
  if (indicatorTimeoutId !== null) {
    window.clearTimeout(indicatorTimeoutId)
    indicatorTimeoutId = null
  }

  const renderKey = `${badgeTheme}|${text}|${iconSvg}`
  if (renderKey !== lastBadgeRenderKey) {
    el.style.borderColor = getBadgeBorderColor(badgeTheme)
    el.innerHTML = `
      <span style="display:flex;align-items:center;justify-content:center;width:16px;height:16px;flex-shrink:0;">
        ${iconSvg}
      </span>
      <span>${escapeHtml(text)}</span>
    `
    lastBadgeRenderKey = renderKey
  }

  el.style.left = `${clientX}px`
  el.style.top = `${clientY - 20}px`
  el.style.opacity = String(
    config.indicatorOpacity ??
      DEFAULT_SUPER_DRAG_CONFIG.indicatorOpacity ??
      1
  )
  el.style.transform = "translate3d(-50%, -100%, 0) scale(1)"
}

export function hideBadgeIndicator(immediately = false): void {
  if (!indicatorElement) return

  if (immediately) {
    indicatorElement.style.opacity = "0"
    indicatorElement.style.transform = "translate3d(-50%, -100%, 0) scale(0.92)"
    return
  }

  if (indicatorTimeoutId !== null) window.clearTimeout(indicatorTimeoutId)
  indicatorTimeoutId = window.setTimeout(() => {
    if (indicatorElement) {
      indicatorElement.style.opacity = "0"
      indicatorElement.style.transform =
        "translate3d(-50%, -100%, 0) scale(0.92)"
    }
    indicatorTimeoutId = null
  }, 180)
}

export function destroyBadgeIndicator(): void {
  indicatorElement = null
  lastBadgeRenderKey = null
  if (indicatorTimeoutId !== null) {
    window.clearTimeout(indicatorTimeoutId)
    indicatorTimeoutId = null
  }
}
