/**
 * Quick Hub - Shadow DOM Styles & Placement CSS
 */

import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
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

export function getShadowStyles(config: QuickHubConfig): string {
  const placement = normalizeEdgePlacement(
    config.placement ?? config.corner,
    DEFAULT_QUICK_HUB_CONFIG.placement
  )
  const { btnCss, menuCss } = getPlacementCss(placement)
  const opacity = config.buttonOpacity ?? 1
  const shape = config.buttonShape ?? "rounded"
  const shapeCss =
    shape === "circle"
      ? "width: 36px; height: 36px; border-radius: 9999px;"
      : shape === "pill"
        ? "width: 44px; height: 32px; border-radius: 9999px;"
        : "width: 36px; height: 36px; border-radius: 10px;"

  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .qh-trigger {
      position: fixed;
      ${btnCss}
      ${shapeCss}
      background: var(--ba-surface-glass-soft);
      backdrop-filter: var(--ba-blur-lg);
      -webkit-backdrop-filter: var(--ba-blur-lg);
      border: 1px solid var(--ba-border);
      box-shadow: var(--ba-shadow-sm);
      color: var(--ba-warning);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: ${OVERLAY_Z_INDEX.hud};
      user-select: none;
      outline: none;
      transition: opacity 0.22s var(--ba-ease-out),
                  transform 0.22s var(--ba-ease-out),
                  background 0.15s ease,
                  border-color 0.15s ease,
                  box-shadow 0.15s ease;
    }

    .qh-trigger:hover {
      background: var(--ba-surface-glass-hover);
      border-color: var(--ba-warning-border);
      box-shadow: var(--ba-shadow-sm), 0 0 12px var(--ba-warning-subtle);
      opacity: 1 !important;
      transform: scale(1.06);
    }

    .qh-trigger:active {
      transform: scale(0.94);
    }

    .qh-trigger.qh-open {
      background: var(--ba-warning-subtle);
      border-color: var(--ba-warning);
      color: var(--ba-warning);
      box-shadow: 0 0 16px var(--ba-warning-subtle);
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

    /* Persistent mode (hoverToReveal === false): idle opacity * 0.35, 100% on hover/open */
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
      border-radius: var(--ba-radius-lg);
      backdrop-filter: var(--ba-blur-lg);
      -webkit-backdrop-filter: var(--ba-blur-lg);
      background: var(--ba-surface-glass);
      border: 1px solid var(--ba-border);
      color: var(--ba-text-primary);
      box-shadow: var(--ba-shadow-md);
      z-index: ${OVERLAY_Z_INDEX.hud};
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
      border-radius: var(--ba-radius-md);
      color: inherit;
      font-family: inherit;
      font-size: 12px;
      line-height: 1.35;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: background var(--ba-duration-fast) ease, color var(--ba-duration-fast) ease;
      outline: none;
    }

    .qh-item:hover,
    .qh-item:focus-visible {
      background: var(--ba-accent-subtle);
      color: var(--ba-accent-text);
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
      color: var(--ba-accent-soft);
    }

    .qh-icon-color {
      color: #f472b6;
    }

    .qh-icon-zap {
      color: var(--ba-warning);
    }

    .qh-icon-scroll {
      color: var(--ba-accent-text);
    }

    .qh-icon-zoom {
      color: #c084fc;
    }

    .qh-icon-link {
      color: #22d3ee;
    }

    .qh-icon-rightclick {
      color: var(--ba-success);
    }

    .qh-icon-markdown {
      color: var(--ba-info);
    }

    .qh-icon-camera {
      color: var(--ba-danger);
    }

    :host([data-ba-theme="light"]) .qh-icon-color {
      color: #db2777;
    }

    :host([data-ba-theme="light"]) .qh-icon-zoom {
      color: #9333ea;
    }

    :host([data-ba-theme="light"]) .qh-icon-link {
      color: #0891b2;
    }

    .qh-status-dot {
      width: 7px;
      height: 7px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-success);
      box-shadow: 0 0 6px var(--ba-success-border);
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
      color: var(--ba-text-muted);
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
      color: var(--ba-warning);
      background: var(--ba-warning-subtle);
      border: 1px solid var(--ba-warning-border);
      flex-shrink: 0;
    }

    .qh-footer {
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px solid var(--ba-border-divider);
    }

    .qh-footer-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      width: 100%;
      padding: 6px 10px;
      border: none;
      background: transparent;
      border-radius: var(--ba-radius-md);
      color: var(--ba-text-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: background var(--ba-duration-fast) ease, color var(--ba-duration-fast) ease;
      outline: none;
    }

    .qh-footer-btn:hover,
    .qh-footer-btn:focus-visible {
      background: var(--ba-accent-subtle);
      color: var(--ba-accent-text);
    }

    .qh-footer-btn.qh-footer-active {
      color: var(--ba-warning);
    }

    .qh-footer-btn.qh-footer-active:hover,
    .qh-footer-btn.qh-footer-active:focus-visible {
      background: var(--ba-warning-subtle);
      color: var(--ba-warning-text);
    }

    .qh-footer-label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `
}
