/**
 * Super Drag - Shadow DOM Indicators (Floating Badge & Radial Pie Menu)
 */

import { escapeHtml } from "~core/escapeHtml"
import { t } from "~core/i18n"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import {
  DEFAULT_SUPER_DRAG_CONFIG,
  type SuperDragAction,
  type SuperDragConfig
} from "~core/types"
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
} from "./constants"
import {
  getTargetAction,
  RADIAL_ICON_CENTERS,
  RADIAL_PATHS
} from "./geometry"
import type { BadgeTheme, DragDirection, DragTargetType } from "./types"

let superDragHost: HTMLDivElement | null = null
let superDragShadow: ShadowRoot | null = null
let indicatorElement: HTMLDivElement | null = null
let indicatorTimeoutId: number | null = null

let radialElement: HTMLDivElement | null = null
let radialTimeoutId: number | null = null
let currentRadialDirection: DragDirection | null = null

export function getCurrentRadialDirection(): DragDirection | null {
  return currentRadialDirection
}

function ensureSuperDragShadow(): ShadowRoot {
  if (
    superDragHost &&
    superDragShadow &&
    document.documentElement.contains(superDragHost)
  ) {
    return superDragShadow
  }
  if (superDragHost && superDragHost.parentNode) {
    superDragHost.parentNode.removeChild(superDragHost)
  }
  const { host, shadow } = createShadowHost("browse-assist-super-drag-host")
  superDragHost = host
  superDragShadow = shadow
  indicatorElement = null
  radialElement = null
  return shadow
}

/**
 * Inline SVGs for indicator icons.
 */
export const ICONS = {
  tabBackground: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  tabForeground: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  windowActive: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/></svg>`,
  windowBg: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M2 8h20"/></svg>`,
  incognito: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5"/><path d="M3 7h18"/><circle cx="7" cy="14" r="2"/><circle cx="17" cy="14" r="2"/></svg>`,
  copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  copyText: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>`,
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  none: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>`
}

/**
 * Returns crisp 24x24 Lucide-style SVG path markup for a Super Drag action
 * rendered inside a radial sector.
 */
export function getRadialActionGlyph(
  action: SuperDragAction,
  targetType: DragTargetType
): string {
  switch (action) {
    case "open_bg_tab":
      return `<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`
    case "open_active_tab":
      return targetType === "text"
        ? `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`
        : `<rect width="18" height="14" x="3" y="5" rx="2"/><path d="M3 10h18"/><path d="M10 5v5"/>`
    case "open_window_active":
      return `<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/>`
    case "open_incognito_active":
      return `<path d="M2 12a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5"/><path d="M3 7h18"/><circle cx="7" cy="14" r="2"/><circle cx="17" cy="14" r="2"/>`
    case "copy_to_clipboard":
      return `<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`
    case "copy_link_text":
      return `<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>`
    case "copy_markdown":
      return `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`
    case "search_image":
      return `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`
    case "none":
    default:
      return `<line x1="6" y1="12" x2="18" y2="12"/>`
  }
}

/**
 * Resolves action display config: text label, icon, and border color theme.
 */
export function getActionDisplay(
  action: SuperDragAction,
  targetType: DragTargetType
): {
  label: string
  shortLabel: string
  icon: string
  theme: BadgeTheme
} {
  const typeLabel =
    targetType === "text"
      ? t("features.superDrag.logic.types.search")
      : targetType === "image"
        ? t("features.superDrag.logic.types.image")
        : t("features.superDrag.logic.types.link")

  switch (action) {
    case "open_bg_tab":
      return {
        label: t("features.superDrag.logic.dropOpenBackground", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenBackground", {
          type: typeLabel
        }),
        icon: ICONS.tabBackground,
        theme: "indigo"
      }
    case "open_active_tab":
      return {
        label: t("features.superDrag.logic.dropOpenActive", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenActive", {
          type: typeLabel
        }),
        icon: ICONS.tabForeground,
        theme: "sky"
      }
    case "open_window_active":
      return {
        label: t("features.superDrag.logic.dropOpenWindow", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenWindow", {
          type: typeLabel
        }),
        icon: ICONS.windowActive,
        theme: "sky"
      }
    case "open_incognito_active":
      return {
        label: t("features.superDrag.logic.dropOpenIncognito", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenIncognito", {
          type: typeLabel
        }),
        icon: ICONS.incognito,
        theme: "amber"
      }
    case "copy_link_text":
      return {
        label: t("features.superDrag.logic.dropCopyLinkText"),
        shortLabel: t("features.superDrag.logic.shortCopyLinkText"),
        icon: ICONS.copyText,
        theme: "sky"
      }
    case "copy_markdown":
      return {
        label: t("features.superDrag.logic.dropCopyMarkdown"),
        shortLabel: t("features.superDrag.logic.shortCopyMarkdown"),
        icon: ICONS.copyText,
        theme: "sky"
      }
    case "search_image":
      return {
        label: t("features.superDrag.logic.dropSearchImage"),
        shortLabel: t("features.superDrag.logic.shortSearchImage"),
        icon: ICONS.search,
        theme: "indigo"
      }
    case "copy_to_clipboard":
      return {
        label:
          targetType === "text"
            ? t("features.superDrag.logic.dropCopyText")
            : targetType === "image"
              ? t("features.superDrag.logic.dropCopyImageLink")
              : t("features.superDrag.logic.dropCopyLinkUrl"),
        shortLabel:
          targetType === "text"
            ? t("features.superDrag.logic.shortCopyText")
            : targetType === "image"
              ? t("features.superDrag.logic.shortCopyImageLink")
              : t("features.superDrag.logic.shortCopyLinkUrl"),
        icon: ICONS.copy,
        theme: "emerald"
      }
    case "none":
    default:
      return {
        label: t("features.superDrag.logic.noAction"),
        shortLabel: t("features.superDrag.logic.noAction"),
        icon: ICONS.none,
        theme: "indigo"
      }
  }
}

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
  }
  return indicatorElement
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
  }
  return radialElement
}

/**
 * Updates or shows the live floating drag badge at the cursor.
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

  const themeBorder =
    badgeTheme === "emerald"
      ? "rgba(52, 211, 153, 0.4)"
      : badgeTheme === "amber"
        ? "rgba(251, 191, 36, 0.4)"
        : badgeTheme === "sky"
          ? "rgba(56, 189, 248, 0.4)"
          : badgeTheme === "violet"
            ? "rgba(167, 139, 250, 0.4)"
            : "rgba(129, 140, 248, 0.4)"

  el.style.borderColor = themeBorder
  el.innerHTML = `
    <span style="display:flex;align-items:center;justify-content:center;width:16px;height:16px;flex-shrink:0;">
      ${iconSvg}
    </span>
    <span>${text}</span>
  `

  el.style.left = `${clientX}px`
  el.style.top = `${clientY - 20}px`
  el.style.opacity = String(
    config.indicatorOpacity ??
      DEFAULT_SUPER_DRAG_CONFIG.indicatorOpacity ??
      1
  )
  el.style.transform = "translate3d(-50%, -100%, 0) scale(1)"
}

/**
 * Updates or shows the Circular Segment Selection (Radial Pie Menu).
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

  // Constrain position within viewport to avoid clipping (radial width is 220px)
  const safeX = Math.max(115, Math.min(window.innerWidth - 115, startX))
  const safeY = Math.max(115, Math.min(window.innerHeight - 115, startY))

  currentRadialDirection = activeDirection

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

  const centerGlyph =
    isDeadzone || isExceeded
      ? `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`
      : targetType === "text"
        ? `<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>`
        : targetType === "link"
          ? `<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" y1="12" x2="16" y2="12"/>`
          : `<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>`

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

  el.innerHTML = `
    <svg width="220" height="220" viewBox="0 0 220 220" style="overflow:visible; filter: drop-shadow(0 14px 28px rgba(0,0,0,0.5));">
      <!-- 4 Action Sectors -->
      ${renderSector("up")}
      ${renderSector("right")}
      ${renderSector("down")}
      ${renderSector("left")}

      <!-- Center Hub (Deadzone / Cancel Hub) -->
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

    <!-- Floating Action Pill Tooltip -->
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

  el.style.left = `${safeX}px`
  el.style.top = `${safeY}px`
  el.style.opacity = String(
    config.indicatorOpacity ??
      DEFAULT_SUPER_DRAG_CONFIG.indicatorOpacity ??
      1
  )
  el.style.transform = "translate3d(-50%, -50%, 0) scale(1)"
}

/**
 * Hides all active drag indicators (badge and radial).
 */
export function hideIndicator(immediately = false): void {
  if (indicatorElement) {
    if (immediately) {
      indicatorElement.style.opacity = "0"
      indicatorElement.style.transform = "translate3d(-50%, -100%, 0) scale(0.92)"
    } else {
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
  }

  if (radialElement) {
    currentRadialDirection = null
    if (immediately) {
      radialElement.style.opacity = "0"
      radialElement.style.transform = "translate3d(-50%, -50%, 0) scale(0.88)"
    } else {
      if (radialTimeoutId !== null) window.clearTimeout(radialTimeoutId)
      radialTimeoutId = window.setTimeout(() => {
        if (radialElement) {
          radialElement.style.opacity = "0"
          radialElement.style.transform =
            "translate3d(-50%, -50%, 0) scale(0.88)"
        }
        radialTimeoutId = null
      }, 180)
    }
  }
}

/**
 * Removes Shadow DOM host and clears all pending indicator timers.
 */
export function destroyIndicator(): void {
  if (superDragHost && superDragHost.parentNode) {
    superDragHost.parentNode.removeChild(superDragHost)
  }
  superDragHost = null
  superDragShadow = null
  indicatorElement = null
  if (indicatorTimeoutId !== null) {
    window.clearTimeout(indicatorTimeoutId)
    indicatorTimeoutId = null
  }

  radialElement = null
  if (radialTimeoutId !== null) {
    window.clearTimeout(radialTimeoutId)
    radialTimeoutId = null
  }

  currentRadialDirection = null
}
