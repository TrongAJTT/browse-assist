/**
 * Quick Scroll - Shadow DOM Icons, Styles & Placement Helpers
 */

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

export function getQuickScrollStyles(theme: "dark" | "light"): string {
  const isDark = theme === "dark"

  return `
    :host {
      all: initial;
      z-index: 2147483645;
      position: fixed;
      pointer-events: none;
    }

    .qs-container {
      position: fixed;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 5px;
      z-index: 2147483645;
      pointer-events: auto;
      opacity: var(--qs-opacity, 1);
      transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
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
      border-radius: 9999px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      outline: none;
      padding: 0;
      margin: 0;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      ${
        isDark
          ? `
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(15, 23, 42, 0.72);
        color: #f8fafc;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.2);
      `
          : `
        border: 1px solid rgba(0, 0, 0, 0.12);
        background: rgba(255, 255, 255, 0.84);
        color: #0f172a;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08);
      `
      }
    }

    .qs-button:hover {
      background: ${isDark ? "#6366f1" : "#4f46e5"};
      color: #ffffff;
      border-color: ${isDark ? "rgba(99, 102, 241, 0.6)" : "rgba(79, 70, 229, 0.6)"};
      transform: scale(1.1);
      box-shadow: 0 6px 20px ${isDark ? "rgba(99, 102, 241, 0.45)" : "rgba(79, 70, 229, 0.35)"};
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
      border-radius: 9999px;
      overflow: hidden;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      ${
        isDark
          ? `
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(15, 23, 42, 0.76);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.2);
      `
          : `
        border: 1px solid rgba(0, 0, 0, 0.12);
        background: rgba(255, 255, 255, 0.88);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08);
      `
      }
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
      border-top: 1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"};
    }

    .qs-container[data-shape="capsule"] .qs-button:hover {
      transform: none;
      box-shadow: none;
      background: ${isDark ? "#6366f1" : "#4f46e5"};
      color: #ffffff;
    }

    .qs-container[data-shape="capsule"] .qs-button:active {
      transform: scale(0.96);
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
