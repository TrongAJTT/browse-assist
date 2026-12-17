/**
 * Quick Hub - Shadow DOM Styles & Placement CSS
 */

import {
  DEFAULT_QUICK_HUB_CONFIG,
  normalizeEdgePlacement,
  type EdgePlacement,
  type QuickHubConfig
} from "~core/types"

export function getPlacementCss(placement: EdgePlacement): {
  btnCss: string
  menuCss: string
} {
  const edge = placement.edge
  const offset = Math.max(0, Math.min(100, placement.offsetPercent))

  switch (edge) {
    case "top": {
      const isNearLeft = offset < 35
      const isNearRight = offset > 65
      const origin = isNearLeft ? "top left" : isNearRight ? "top right" : "top center"
      const menuLeftCss = isNearLeft
        ? `left: clamp(16px, ${offset}vw - 18px, calc(100vw - 266px));`
        : isNearRight
          ? `left: clamp(16px, calc(${offset}vw - 232px), calc(100vw - 266px));`
          : `left: clamp(16px, calc(${offset}vw - 125px), calc(100vw - 266px));`

      return {
        btnCss: `top: 16px; left: calc(16px + (100vw - 32px) * ${offset} / 100); transform: translateX(-${offset}%);`,
        menuCss: `top: 56px; ${menuLeftCss} transform-origin: ${origin};`
      }
    }
    case "bottom": {
      const isNearLeft = offset < 35
      const isNearRight = offset > 65
      const origin = isNearLeft ? "bottom left" : isNearRight ? "bottom right" : "bottom center"
      const menuLeftCss = isNearLeft
        ? `left: clamp(16px, ${offset}vw - 18px, calc(100vw - 266px));`
        : isNearRight
          ? `left: clamp(16px, calc(${offset}vw - 232px), calc(100vw - 266px));`
          : `left: clamp(16px, calc(${offset}vw - 125px), calc(100vw - 266px));`

      return {
        btnCss: `bottom: 16px; left: calc(16px + (100vw - 32px) * ${offset} / 100); transform: translateX(-${offset}%);`,
        menuCss: `bottom: 56px; ${menuLeftCss} transform-origin: ${origin};`
      }
    }
    case "left": {
      const isNearTop = offset < 35
      const isNearBottom = offset > 65
      const origin = isNearTop ? "top left" : isNearBottom ? "bottom left" : "center left"
      const menuTopCss = isNearTop
        ? `top: clamp(16px, ${offset}vh - 18px, calc(100vh - 320px));`
        : isNearBottom
          ? `bottom: clamp(16px, calc(100vh - ${offset}vh - 18px), calc(100vh - 320px));`
          : `top: clamp(16px, calc(${offset}vh - 150px), calc(100vh - 320px));`

      return {
        btnCss: `left: 16px; top: calc(16px + (100vh - 32px) * ${offset} / 100); transform: translateY(-${offset}%);`,
        menuCss: `left: 56px; ${menuTopCss} transform-origin: ${origin};`
      }
    }
    case "right":
    default: {
      const isNearTop = offset < 35
      const isNearBottom = offset > 65
      const origin = isNearTop ? "top right" : isNearBottom ? "bottom right" : "center right"
      const menuTopCss = isNearTop
        ? `top: clamp(16px, ${offset}vh - 18px, calc(100vh - 320px));`
        : isNearBottom
          ? `bottom: clamp(16px, calc(100vh - ${offset}vh - 18px), calc(100vh - 320px));`
          : `top: clamp(16px, calc(${offset}vh - 150px), calc(100vh - 320px));`

      return {
        btnCss: `right: 16px; top: calc(16px + (100vh - 32px) * ${offset} / 100); transform: translateY(-${offset}%);`,
        menuCss: `right: 56px; ${menuTopCss} transform-origin: ${origin};`
      }
    }
  }
}

export function getShadowStyles(
  config: QuickHubConfig,
  pageTheme: "dark" | "light" = "dark"
): string {
  const placement = normalizeEdgePlacement(
    config.placement ?? config.corner,
    DEFAULT_QUICK_HUB_CONFIG.placement
  )
  const { btnCss, menuCss } = getPlacementCss(placement)
  const isDark = pageTheme === "dark"
  const opacity = config.buttonOpacity ?? 1
  const shape = config.buttonShape ?? "rounded"
  const shapeCss =
    shape === "circle"
      ? "width: 36px; height: 36px; border-radius: 9999px;"
      : shape === "pill"
        ? "width: 44px; height: 32px; border-radius: 9999px;"
        : "width: 36px; height: 36px; border-radius: 10px;"

  return `
    :host {
      all: initial;
      position: static;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .qh-trigger {
      position: fixed;
      ${btnCss}
      ${shapeCss}
      background: ${isDark ? "rgba(18, 18, 24, 0.84)" : "rgba(255, 255, 255, 0.88)"};
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid ${isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 23, 42, 0.14)"};
      box-shadow: ${
        isDark
          ? "0 4px 18px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)"
          : "0 4px 16px rgba(15, 23, 42, 0.12), 0 1px 3px rgba(15, 23, 42, 0.08)"
      };
      color: ${isDark ? "#fbbf24" : "#d97706"};
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
      user-select: none;
      outline: none;
      transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                  transform 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                  background 0.15s ease,
                  border-color 0.15s ease,
                  box-shadow 0.15s ease;
    }

    .qh-trigger:hover {
      background: ${isDark ? "rgba(28, 28, 38, 0.95)" : "rgba(255, 255, 255, 0.98)"};
      border-color: rgba(251, 191, 36, 0.55);
      box-shadow: ${
        isDark
          ? "0 6px 22px rgba(0, 0, 0, 0.5), 0 0 12px rgba(251, 191, 36, 0.25)"
          : "0 6px 20px rgba(15, 23, 42, 0.16), 0 0 10px rgba(245, 158, 11, 0.22)"
      };
      opacity: 1 !important;
      transform: scale(1.06);
    }

    .qh-trigger:active {
      transform: scale(0.94);
    }

    .qh-trigger.qh-open {
      background: rgba(251, 191, 36, 0.15);
      border-color: #fbbf24;
      color: #f59e0b;
      box-shadow: 0 0 16px rgba(251, 191, 36, 0.35);
      opacity: 1 !important;
      pointer-events: auto !important;
      transform: scale(1) !important;
    }

    /* Proximity mode (hoverToReveal === true) */
    .qh-trigger.qh-proximity.qh-hidden {
      opacity: 0;
      pointer-events: none;
      transform: scale(0.85);
    }

    .qh-trigger.qh-proximity.qh-visible {
      opacity: ${opacity};
      pointer-events: auto;
      transform: scale(1);
    }

    /* Persistent mode (hoverToReveal === false): idle opacity * 0.3, 100% on hover/open */
    .qh-trigger.qh-persistent {
      opacity: ${Number((opacity * 0.35).toFixed(2))};
      pointer-events: auto;
      transform: scale(1);
    }

    .qh-menu {
      position: fixed;
      ${menuCss}
      min-width: 204px;
      max-width: min(260px, calc(100vw - 32px));
      padding: 5px;
      border-radius: 12px;
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      ${
        isDark
          ? `
        background: rgba(15, 23, 42, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #f1f5f9;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 0, 0, 0.25);
      `
          : `
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(15, 23, 42, 0.12);
        color: #0f172a;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.04);
      `
      }
      z-index: 2147483647;
      opacity: 0;
      pointer-events: none;
      transform: scale(0.95);
      transition: opacity 0.14s ease-out, transform 0.14s ease-out;
    }

    .qh-menu.qh-menu-open {
      opacity: 1;
      pointer-events: auto;
      transform: scale(1);
    }

    .qh-items-list {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .qh-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 7px 10px;
      border: none;
      background: transparent;
      border-radius: 8px;
      color: inherit;
      font-family: inherit;
      font-size: 12px;
      line-height: 1.35;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: background 0.12s ease, color 0.12s ease;
      outline: none;
    }

    .qh-item:hover,
    .qh-item:focus-visible {
      background: ${isDark ? "rgba(99, 102, 241, 0.22)" : "rgba(79, 70, 229, 0.1)"};
      color: ${isDark ? "#c7d2fe" : "#4338ca"};
    }

    .qh-item:active {
      transform: scale(0.99);
    }

    .qh-item-content {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .qh-icon-box {
      width: 16px;
      height: 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .qh-icon-pip {
      color: ${isDark ? "#818cf8" : "#4f46e5"};
    }

    .qh-icon-color {
      color: ${isDark ? "#f472b6" : "#db2777"};
    }

    .qh-icon-zap {
      color: ${isDark ? "#fbbf24" : "#d97706"};
    }

    .qh-icon-scroll {
      color: ${isDark ? "#a5b4fc" : "#4f46e5"};
    }

    .qh-icon-zoom {
      color: ${isDark ? "#c084fc" : "#9333ea"};
    }

    .qh-icon-link {
      color: ${isDark ? "#22d3ee" : "#0891b2"};
    }

    .qh-icon-rightclick {
      color: ${isDark ? "#34d399" : "#059669"};
    }

    .qh-icon-markdown {
      color: ${isDark ? "#38bdf8" : "#0284c7"};
    }

    .qh-icon-camera {
      color: ${isDark ? "#fb7185" : "#e11d48"};
    }

    .qh-status-dot {
      width: 7px;
      height: 7px;
      border-radius: 9999px;
      background: #10b981;
      box-shadow: 0 0 6px rgba(16, 185, 129, 0.7);
      flex-shrink: 0;
    }

    .qh-item-name {
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .qh-empty-msg {
      padding: 14px 10px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
      line-height: 1.4;
    }

    .qh-item:disabled,
    .qh-item.qh-item-blocked {
      opacity: 0.48;
      cursor: not-allowed;
    }

    .qh-item:disabled:hover,
    .qh-item.qh-item-blocked:hover {
      background: transparent;
      transform: none;
    }

    .qh-site-off-badge {
      margin-left: auto;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.16);
      border: 1px solid rgba(245, 158, 11, 0.35);
      flex-shrink: 0;
    }

    .qh-footer {
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px solid ${isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.08)"};
    }

    .qh-footer-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      width: 100%;
      padding: 6px 10px;
      border: none;
      background: transparent;
      border-radius: 8px;
      color: ${isDark ? "#94a3b8" : "#64748b"};
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: background 0.12s ease, color 0.12s ease;
      outline: none;
    }

    .qh-footer-btn:hover,
    .qh-footer-btn:focus-visible {
      background: ${isDark ? "rgba(99, 102, 241, 0.18)" : "rgba(79, 70, 229, 0.08)"};
      color: ${isDark ? "#c7d2fe" : "#4338ca"};
    }

    .qh-footer-btn.qh-footer-active {
      color: ${isDark ? "#fbbf24" : "#b45309"};
    }

    .qh-footer-btn.qh-footer-active:hover,
    .qh-footer-btn.qh-footer-active:focus-visible {
      background: ${isDark ? "rgba(245, 158, 11, 0.16)" : "rgba(217, 119, 6, 0.12)"};
      color: ${isDark ? "#fcd34d" : "#92400e"};
    }

    .qh-footer-label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `
}
