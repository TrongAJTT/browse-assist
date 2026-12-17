/**
 * Super Drag - Radial Pie Menu Indicator Renderer
 */

import { escapeHtml } from "~core/escapeHtml"
import { t } from "~core/i18n"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { DEFAULT_SUPER_DRAG_CONFIG, type SuperDragConfig } from "~core/types"
import {
  RADIAL_BG_DISABLED,
  RADIAL_BG_IDLE,
  RADIAL_CENTER,
  RADIAL_CENTER_BG,
  RADIAL_CENTER_STROKE,
  RADIAL_DEADZONE_BG,
  RADIAL_DEADZONE_STROKE,
  RADIAL_INNER_RADIUS,
  RADIAL_STROKE_DISABLED,
  RADIAL_STROKE_IDLE,
  RADIAL_STROKE_WIDTH_ACTIVE,
  RADIAL_STROKE_WIDTH_IDLE,
  RADIAL_THEME_PALETTE,
  type RadialTheme
} from "../constants"
import {
  getTargetAction,
  RADIAL_ICON_CENTERS,
  RADIAL_PATHS
} from "../geometry"
import type { DragDirection, DragTargetType } from "../types"
import { getActionDisplay, getRadialActionGlyph } from "./display"
import { ensureSuperDragShadow } from "./host"

let radialElement: HTMLDivElement | null = null
let radialTimeoutId: number | null = null
let currentRadialDirection: DragDirection | null = null
let lastRadialRenderKey: string | null = null

export function getCurrentRadialDirection(): DragDirection | null {
  return currentRadialDirection
}

function getOrCreateRadialIndicator(): HTMLDivElement {
  const shadow = ensureSuperDragShadow()
  if (!radialElement || !shadow.contains(radialElement)) {
    radialElement = document.createElement("div")
    radialElement.id = "browse-assist-radial-indicator"
    radialElement.style.cssText = `
      position: fixed;
      z-index: ${OVERLAY_Z_INDEX.hud};
      width: 220px;
      height: 220px;
      pointer-events: none;
      user-select: none;
      opacity: 0;
      transform: translate3d(-50%, -50%, 0) scale(0.9);
      transition: opacity 0.16s ease-out, transform 0.16s var(--ba-ease-out);
      font-family: var(--ba-font-sans);
    `
    shadow.appendChild(radialElement)
    lastRadialRenderKey = null
  }
  return radialElement
}

function getRadialCenterGlyph(
  targetType: DragTargetType,
  isDeadzone: boolean,
  isExceeded: boolean
): string {
  if (isDeadzone || isExceeded) {
    return `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`
  }
  if (targetType === "text") {
    return `<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>`
  }
  if (targetType === "link") {
    return `<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>`
  }
  return `<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>`
}

function renderRadialMarkup(
  activeDirection: DragDirection | null,
  targetType: DragTargetType,
  config: SuperDragConfig,
  isExceeded: boolean
): string {
  const isDeadzone = activeDirection === null && !isExceeded
  const activeAction = activeDirection
    ? getTargetAction(config, targetType, activeDirection)
    : "none"
  const activeDisplay = activeDirection
    ? getActionDisplay(activeAction, targetType)
    : null
  const activeTheme: RadialTheme =
    !activeDirection || activeAction === "none"
      ? "muted"
      : activeDisplay?.theme ?? "indigo"
  const activePalette = RADIAL_THEME_PALETTE[activeTheme]

  const centerGlyph = getRadialCenterGlyph(targetType, isDeadzone, isExceeded)
  const centerIconColor =
    isDeadzone || isExceeded ? "#f87171" : activePalette.iconColor

  const renderSector = (dir: DragDirection) => {
    const dirAction = getTargetAction(config, targetType, dir)
    const isDisabled = dirAction === "none"
    const isHovered = activeDirection === dir
    const dirDisplay = getActionDisplay(dirAction, targetType)
    const dirTheme: RadialTheme = isDisabled ? "muted" : dirDisplay.theme
    const palette = RADIAL_THEME_PALETTE[dirTheme]

    const fill = isHovered
      ? palette.fill
      : isDisabled
        ? RADIAL_BG_DISABLED
        : RADIAL_BG_IDLE
    const stroke = isHovered
      ? palette.stroke
      : isDisabled
        ? RADIAL_STROKE_DISABLED
        : RADIAL_STROKE_IDLE
    const strokeWidth = isHovered
      ? RADIAL_STROKE_WIDTH_ACTIVE
      : RADIAL_STROKE_WIDTH_IDLE
    const filter =
      isHovered && palette.glow !== "none" ? `filter="${palette.glow}"` : ""

    const { x, y } = RADIAL_ICON_CENTERS[dir]
    const iconColor = isHovered
      ? "#ffffff"
      : isDisabled
        ? "rgba(148, 163, 184, 0.35)"
        : "rgba(226, 232, 240, 0.85)"
    const iconStrokeWidth = isHovered ? "2.4" : "2.1"

    return `
      <g>
        <path d="${RADIAL_PATHS[dir]}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" ${filter} style="transition: fill 0.12s ease, stroke 0.12s ease;"/>
        <g transform="translate(${x - 9}, ${y - 9}) scale(0.75)" fill="none" stroke="${iconColor}" stroke-width="${iconStrokeWidth}" stroke-linecap="round" stroke-linejoin="round">
          ${getRadialActionGlyph(dirAction, targetType)}
        </g>
      </g>
    `
  }

  const centerStroke =
    isDeadzone || isExceeded
      ? RADIAL_DEADZONE_STROKE
      : activeDirection && activeAction !== "none"
        ? activePalette.pillBorder
        : RADIAL_CENTER_STROKE

  const pillBorder =
    isDeadzone || isExceeded
      ? "rgba(248, 113, 113, 0.5)"
      : activePalette.pillBorder

  return `
    <svg width="220" height="220" viewBox="0 0 220 220" style="overflow:visible; filter: drop-shadow(0 14px 28px rgba(0,0,0,0.5));">
      ${renderSector("up")}
      ${renderSector("right")}
      ${renderSector("down")}
      ${renderSector("left")}

      <circle cx="${RADIAL_CENTER}" cy="${RADIAL_CENTER}" r="${RADIAL_INNER_RADIUS - 3}"
        fill="${isDeadzone || isExceeded ? RADIAL_DEADZONE_BG : RADIAL_CENTER_BG}"
        stroke="${centerStroke}"
        stroke-width="${isDeadzone || isExceeded ? "1.6" : "1.4"}"
        stroke-dasharray="${isDeadzone || isExceeded ? "4 3" : "none"}"
        style="transition: all 0.15s ease;"
      />
      <g transform="translate(100, 100) scale(0.8333)" fill="none" stroke="${centerIconColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        ${centerGlyph}
      </g>
    </svg>

    <div style="
      position: absolute;
      bottom: -34px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-surface-app);
      color: var(--ba-text-primary);
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      white-space: nowrap;
      border: 1px solid ${pillBorder};
      box-shadow: var(--ba-shadow-md);
      transition: all 0.15s ease;
    ">
      ${isExceeded
      ? `<span style="color:var(--ba-danger-text);">${escapeHtml(t("features.superDrag.logic.exceededMax"))}</span>`
      : isDeadzone
        ? `<span style="color:var(--ba-danger-text);">${escapeHtml(t("features.superDrag.logic.releaseToCancel"))}</span>`
        : `<span style="display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex-shrink:0;">${activeDisplay?.icon ?? ""}</span><span>${escapeHtml(activeDisplay?.shortLabel ?? "")}</span>`
    }
    </div>
  `
}

/**
 * Updates or shows the Circular Segment Selection (Radial Pie Menu).
 * Memoizes SVG markup so dragover only rebuilds DOM when direction/state/config changes.
 */
export function updateRadialIndicator(
  startX: number,
  startY: number,
  activeDirection: DragDirection | null,
  targetType: DragTargetType,
  config: SuperDragConfig,
  isExceeded = false
): void {
  const el = getOrCreateRadialIndicator()
  if (radialTimeoutId !== null) {
    window.clearTimeout(radialTimeoutId)
    radialTimeoutId = null
  }

  const safeX = Math.max(115, Math.min(window.innerWidth - 115, startX))
  const safeY = Math.max(115, Math.min(window.innerHeight - 115, startY))

  currentRadialDirection = activeDirection

  const actionsSig = (["up", "right", "down", "left"] as const)
    .map((dir) => getTargetAction(config, targetType, dir))
    .join(",")
  const renderKey = `${targetType}|${activeDirection ?? "none"}|${isExceeded}|${actionsSig}`

  if (renderKey !== lastRadialRenderKey) {
    el.innerHTML = renderRadialMarkup(
      activeDirection,
      targetType,
      config,
      isExceeded
    )
    lastRadialRenderKey = renderKey
  }

  el.style.left = `${safeX}px`
  el.style.top = `${safeY}px`
  el.style.opacity = String(
    config.indicatorOpacity ??
      DEFAULT_SUPER_DRAG_CONFIG.indicatorOpacity ??
      1
  )
  el.style.transform = "translate3d(-50%, -50%, 0) scale(1)"
}

export function hideRadialIndicator(immediately = false): void {
  if (!radialElement) return

  currentRadialDirection = null
  if (immediately) {
    radialElement.style.opacity = "0"
    radialElement.style.transform = "translate3d(-50%, -50%, 0) scale(0.88)"
    return
  }

  if (radialTimeoutId !== null) window.clearTimeout(radialTimeoutId)
  radialTimeoutId = window.setTimeout(() => {
    if (radialElement) {
      radialElement.style.opacity = "0"
      radialElement.style.transform = "translate3d(-50%, -50%, 0) scale(0.88)"
    }
    radialTimeoutId = null
  }, 180)
}

export function destroyRadialIndicator(): void {
  radialElement = null
  lastRadialRenderKey = null
  currentRadialDirection = null
  if (radialTimeoutId !== null) {
    window.clearTimeout(radialTimeoutId)
    radialTimeoutId = null
  }
}
