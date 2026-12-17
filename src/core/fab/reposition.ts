/**
 * Shared visual repositioning controller for in-page Floating Action Buttons (FABs).
 * Displays a subtle Shadow DOM perimeter guide and live-snaps the FAB along
 * allowed edges as the pointer moves, committing once to storage on click/release.
 */

import { t } from "~core/i18n"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { showContentToast } from "~core/toast"
import type { EdgePlacement, ScreenEdge } from "~core/types"

import { computeEdgePlacementFromPoint, type RectBounds } from "./placementMath"

export interface FabRepositionOptions {
  initialPlacement: EdgePlacement
  allowedEdges: readonly ScreenEdge[]
  getBounds: () => RectBounds
  onPreview: (placement: EdgePlacement) => void
  onCommit: (placement: EdgePlacement) => void | Promise<void>
  onEnd?: () => void
  /** Mouse button whose release commits placement: 0 (left click, default) or 2 (right-button hold-drag). */
  commitButton?: 0 | 2
  /** Optional custom hint text shown in the top pill. */
  hintText?: string
}

const REPOSITION_HOST_ID = "__browse_assist_fab_reposition_overlay__"

let activeHost: HTMLDivElement | null = null
let activeCancel: (() => void) | null = null

export function isFabRepositioning(): boolean {
  return activeHost !== null
}

export function cancelFabReposition(): void {
  if (activeCancel) {
    activeCancel()
  }
}

export function startFabReposition(options: FabRepositionOptions): void {
  if (typeof document === "undefined" || !document.documentElement) return

  // Cancel any existing reposition session first
  if (activeCancel) {
    activeCancel()
  }

  let latestPlacement: EdgePlacement = { ...options.initialPlacement }
  let isFinished = false

  const bounds = options.getBounds()

  const { host, shadow } = createShadowHost(REPOSITION_HOST_ID, {
    zIndex: OVERLAY_Z_INDEX.panel,
    hostCssText: `
      all: initial;
      position: fixed;
      inset: 0;
      z-index: ${OVERLAY_Z_INDEX.panel};
      pointer-events: auto;
      cursor: move;
    `
  })

  const style = document.createElement("style")
  style.textContent = `
    .reposition-backdrop {
      position: fixed;
      inset: 0;
      background: var(--ba-backdrop);
      cursor: move;
    }

    .reposition-frame {
      position: fixed;
      left: ${bounds.left}px;
      top: ${bounds.top}px;
      width: ${bounds.width}px;
      height: ${bounds.height}px;
      box-sizing: border-box;
      border: 2px dashed var(--ba-accent);
      border-radius: 10px;
      background: var(--ba-accent-subtle);
      pointer-events: none;
    }

    .reposition-hint {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-surface-glass);
      border: 1px solid var(--ba-accent-border);
      color: var(--ba-text-primary);
      font-family: var(--ba-font-sans);
      font-size: 12px;
      font-weight: 600;
      box-shadow: var(--ba-shadow-md);
      pointer-events: none;
      white-space: nowrap;
    }

    .reposition-dot {
      width: 8px;
      height: 8px;
      border-radius: var(--ba-radius-pill);
      background: var(--ba-accent-soft);
      box-shadow: 0 0 8px var(--ba-accent-glow);
    }
  `

  const backdrop = document.createElement("div")
  backdrop.className = "reposition-backdrop"

  const frame = document.createElement("div")
  frame.className = "reposition-frame"

  const hint = document.createElement("div")
  hint.className = "reposition-hint"
  const dot = document.createElement("span")
  dot.className = "reposition-dot"
  const hintText = document.createElement("span")
  hintText.textContent = options.hintText ?? t("content.fabMenu.dragHint")
  hint.appendChild(dot)
  hint.appendChild(hintText)

  shadow.appendChild(style)
  shadow.appendChild(backdrop)
  shadow.appendChild(frame)
  shadow.appendChild(hint)
  document.documentElement.appendChild(host)

  const cleanup = () => {
    window.removeEventListener("pointermove", handlePointerMove, {
      capture: true
    })
    window.removeEventListener("pointerup", handleCommitPointer, {
      capture: true
    })
    window.removeEventListener("keydown", handleKeyDown, { capture: true })
    window.removeEventListener("contextmenu", handleContextMenu, {
      capture: true
    })
    if (host.parentNode) {
      host.parentNode.removeChild(host)
    }
    if (activeHost === host) {
      activeHost = null
      activeCancel = null
    }
    options.onEnd?.()
  }

  const updateFromPointer = (clientX: number, clientY: number) => {
    const liveBounds = options.getBounds()
    frame.style.left = `${liveBounds.left}px`
    frame.style.top = `${liveBounds.top}px`
    frame.style.width = `${liveBounds.width}px`
    frame.style.height = `${liveBounds.height}px`

    latestPlacement = computeEdgePlacementFromPoint(
      { x: clientX, y: clientY },
      liveBounds,
      options.allowedEdges
    )
    options.onPreview(latestPlacement)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (isFinished) return
    updateFromPointer(e.clientX, e.clientY)
  }

  const commitButton = options.commitButton ?? 0

  const handleCommitPointer = (e: PointerEvent) => {
    if (isFinished) return
    if (e.button !== commitButton) return
    e.preventDefault()
    e.stopPropagation()
    updateFromPointer(e.clientX, e.clientY)
    isFinished = true
    cleanup()
    void options.onCommit(latestPlacement)
    showContentToast({
      message: t("content.fabMenu.positionSaved"),
      type: "success",
      duration: 1400
    })
  }

  const cancel = () => {
    if (isFinished) return
    isFinished = true
    options.onPreview(options.initialPlacement)
    cleanup()
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      cancel()
    }
  }

  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Only right-click cancels when in left-click reposition mode;
    // in right-button hold-drag mode (commitButton === 2), suppress the browser menu without cancelling.
    if (commitButton === 0) {
      cancel()
    }
  }

  activeHost = host
  activeCancel = cancel

  window.addEventListener("pointermove", handlePointerMove, { capture: true })
  window.addEventListener("pointerup", handleCommitPointer, { capture: true })
  window.addEventListener("keydown", handleKeyDown, { capture: true })
  window.addEventListener("contextmenu", handleContextMenu, { capture: true })
}
