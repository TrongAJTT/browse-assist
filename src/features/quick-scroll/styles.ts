/**
 * Quick Scroll - Shadow DOM Icons, Styles & Placement Helpers
 */

import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import {
  DEFAULT_QUICK_SCROLL_CONFIG,
  normalizeEdgePlacement,
  type QuickScrollConfig
} from "~core/types"

export const UP_ARROW_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="m18 15-6-6-6 6"/>
  </svg>
`
export const RETURN_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 14 4 9l5-5"/>
    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>
  </svg>
`
export const DOWN_ARROW_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="m6 9 6 6 6-6"/>
  </svg>
`

export function getQuickScrollStyles(): string {
  return `
    .qs-container {
      position: fixed;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 5px;
      z-index: ${OVERLAY_Z_INDEX.fab};
      pointer-events: auto;
      opacity: var(--qs-opacity, 1);
      transition: opacity 0.3s var(--ba-ease-out), transform 0.3s var(--ba-ease-out);
      user-select: none;
      -webkit-user-select: none;
    }

    /* 6 Screen Positions (3 rows x 2 columns) */
    .qs-pos-top-left {
      left: 18px;
      top: 24px;
    }

    .qs-pos-top-right {
      right: 18px;
      top: 24px;
    }

    .qs-pos-center-left {
      left: 18px;
      top: 50%;
      transform: translateY(-50%);
    }

    .qs-pos-center-right {
      right: 18px;
      top: 50%;
      transform: translateY(-50%);
    }

    .qs-pos-bottom-left {
      left: 18px;
      bottom: 24px;
    }

    .qs-pos-bottom-right {
      right: 18px;
      bottom: 24px;
    }

    .qs-dimmed {
      opacity: 0.28;
    }

    .qs-container:hover,
    .qs-container:focus-within {
      opacity: 1 !important;
    }

    .qs-button {
      width: 38px;
      height: 38px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--ba-radius-pill);
      cursor: pointer;
      transition: all 0.2s var(--ba-ease-out);
      outline: none;
      padding: 0;
      margin: 0;
      backdrop-filter: var(--ba-blur-md);
      -webkit-backdrop-filter: var(--ba-blur-md);
      border: 1px solid var(--ba-border);
      background: var(--ba-surface-glass-soft);
      color: var(--ba-text-primary);
      box-shadow: var(--ba-shadow-sm);
    }

    .qs-button:hover {
      background: var(--ba-accent);
      color: #ffffff;
      border-color: var(--ba-border-focus);
      transform: scale(1.1);
      box-shadow: 0 6px 20px var(--ba-accent-glow);
    }

    .qs-button:active {
      transform: scale(0.95);
    }

    /* Rounded Square Shape */
    .qs-container[data-shape="rounded"] .qs-button {
      border-radius: 10px;
    }

    /* Unified Vertical Capsule Shape */
    .qs-container[data-shape="capsule"] {
      gap: 0;
      padding: 0;
      border-radius: var(--ba-radius-pill);
      overflow: hidden;
      backdrop-filter: var(--ba-blur-md);
      -webkit-backdrop-filter: var(--ba-blur-md);
      border: 1px solid var(--ba-border);
      background: var(--ba-surface-glass-soft);
      box-shadow: var(--ba-shadow-sm);
    }

    .qs-container[data-shape="capsule"] .qs-button {
      width: 38px;
      height: 34px;
      border: none;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }

    .qs-container[data-shape="capsule"] .qs-button + .qs-button:not(.qs-hidden) {
      border-top: 1px solid var(--ba-border-divider);
    }

    .qs-container[data-shape="capsule"] .qs-button:hover {
      transform: none;
      box-shadow: none;
      background: var(--ba-accent);
      color: #ffffff;
    }

    .qs-container[data-shape="capsule"] .qs-button:active {
      transform: scale(0.96);
    }

    .qs-container.qs-pan-active {
      opacity: 0 !important;
      pointer-events: none !important;
    }

    .qs-pan-backdrop {
      position: fixed;
      inset: 0;
      z-index: ${OVERLAY_Z_INDEX.backdrop};
      pointer-events: auto;
      cursor: ns-resize;
      background: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    .qs-pan-zone {
      position: fixed;
      transform: translateY(-50%);
      width: 44px;
      height: 108px;
      border-radius: var(--ba-radius-pill);
      z-index: ${OVERLAY_Z_INDEX.panel};
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 8px 0;
      backdrop-filter: var(--ba-blur-md);
      -webkit-backdrop-filter: var(--ba-blur-md);
      user-select: none;
      -webkit-user-select: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
      border: 1px solid var(--ba-accent-border);
      background: var(--ba-surface-glass);
      color: var(--ba-text-secondary);
      box-shadow: var(--ba-shadow-md);
    }

    .qs-pan-up,
    .qs-pan-down {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 20px;
      transition: color var(--ba-duration-fast) ease, transform var(--ba-duration-fast) ease;
    }

    .qs-pan-zone[data-direction="up"] .qs-pan-up {
      color: var(--ba-accent-soft);
      transform: translateY(-2px) scale(1.12);
    }

    .qs-pan-zone[data-direction="down"] .qs-pan-down {
      color: var(--ba-accent-soft);
      transform: translateY(2px) scale(1.12);
    }

    .qs-pan-track {
      position: relative;
      width: 6px;
      height: 52px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-border-divider);
    }

    .qs-pan-center {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 6px;
      height: 6px;
      border-radius: var(--ba-radius-pill);
      transform: translate(-50%, -50%);
      background: var(--ba-text-muted);
      transition: transform var(--ba-duration-fast) ease, background-color var(--ba-duration-fast) ease;
    }

    .qs-pan-zone[data-direction="idle"] .qs-pan-center {
      background: var(--ba-accent-soft);
      transform: translate(-50%, -50%) scale(1.25);
    }

    .qs-pan-puck {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 14px;
      height: 14px;
      border-radius: var(--ba-radius-pill);
      transform: translate(-50%, -50%);
      background: var(--ba-accent);
      box-shadow: 0 2px 8px var(--ba-accent-glow);
      transition: transform 0.06s linear;
    }

    .qs-hidden {
      display: none !important;
    }
  `
}

export function applyPlacementStyle(
  containerElement: HTMLDivElement,
  config: QuickScrollConfig
): void {
  containerElement.setAttribute(
    "data-shape",
    config.buttonShape ?? DEFAULT_QUICK_SCROLL_CONFIG.buttonShape ?? "circle"
  )
  containerElement.style.setProperty(
    "--qs-opacity",
    String(config.opacity ?? DEFAULT_QUICK_SCROLL_CONFIG.opacity ?? 1)
  )
  const placement = normalizeEdgePlacement(
    config.placement ?? config.position,
    DEFAULT_QUICK_SCROLL_CONFIG.placement
  )
  const edge = placement.edge === "left" ? "left" : "right"
  const offset = Math.max(0, Math.min(100, placement.offsetPercent))
  containerElement.style.left = edge === "left" ? "18px" : "auto"
  containerElement.style.right = edge === "right" ? "18px" : "auto"
  containerElement.style.top = `calc(24px + (100vh - 48px) * ${offset} / 100)`
  containerElement.style.bottom = "auto"
  containerElement.style.transform = `translateY(-${offset}%)`
}
