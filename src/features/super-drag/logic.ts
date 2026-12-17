/**
 * Super Drag - Content Script Logic
 * Intercepts dragstart, dragover, and dragend events to trigger directional actions:
 * Supports 4 directions (up, down, left, right) configurable per target (text, link, image).
 */

import { extractAnchorText } from "~core/linkUtils"
import { DEFAULT_SUPER_DRAG_CONFIG, type SuperDragConfig } from "~core/types"
import { executeSuperDragAction } from "./actions"
import { MAX_DRAG_DISTANCE, MIN_DRAG_DISTANCE } from "./constants"
import {
  getDragDirection,
  getRadialDirection,
  getTargetAction
} from "./geometry"
import {
  destroyIndicator,
  getActionDisplay,
  getCurrentRadialDirection,
  hideIndicator,
  updateBadgeIndicator,
  updateRadialIndicator
} from "./indicator"
import type { DragDirection, DragSession } from "./types"

export {
  MIN_DRAG_DISTANCE,
  MAX_DRAG_DISTANCE,
  RADIAL_INNER_RADIUS,
  RADIAL_OUTER_RADIUS,
  RADIAL_OPACITY_IDLE,
  RADIAL_OPACITY_ACTIVE
} from "./constants"
export type { DragDirection } from "./types"

let isActive = false
let currentConfig: SuperDragConfig = { ...DEFAULT_SUPER_DRAG_CONFIG }
let activeSession: DragSession | null = null

/**
 * Checks if target is an editable form element where native drag must not be hijacked.
 */
function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false

  const tagName = target.tagName.toUpperCase()
  if (tagName === "INPUT" || tagName === "TEXTAREA") return true
  if (target.isContentEditable) return true
  if (target.closest("[contenteditable='true']")) return true

  return false
}

/**
 * Captures drag start coordinates and extracts link, image, or selected text.
 */
function onDragStart(event: DragEvent): void {
  if (!isActive) return

  if (isEditableElement(event.target)) {
    activeSession = null
    return
  }

  const target = event.target as HTMLElement | null

  // 1. Check if dragging an image element (<img>)
  if (currentConfig.openImages) {
    const img =
      target instanceof HTMLImageElement
        ? target
        : target?.querySelector?.("img")
    const imgSrc = img?.currentSrc || img?.src
    if (
      imgSrc &&
      (imgSrc.startsWith("http://") ||
        imgSrc.startsWith("https://") ||
        imgSrc.startsWith("data:") ||
        imgSrc.startsWith("blob:"))
    ) {
      activeSession = {
        startX: event.clientX,
        startY: event.clientY,
        type: "image",
        payload: imgSrc
      }
      return
    }
  }

  // 2. Check if dragging a hyperlink (<a>)
  const anchor = target?.closest?.("a")
  if (currentConfig.openHyperlinks && anchor && anchor.href) {
    activeSession = {
      startX: event.clientX,
      startY: event.clientY,
      type: "link",
      payload: anchor.href,
      extraText: extractAnchorText(anchor, anchor.href)
    }
    return
  }

  // 3. Check if dragging highlighted text
  if (currentConfig.searchSelectedText) {
    const selectedText = window.getSelection()?.toString().trim()
    if (selectedText) {
      activeSession = {
        startX: event.clientX,
        startY: event.clientY,
        type: "text",
        payload: selectedText
      }
      return
    }
  }

  activeSession = null
}

/**
 * Updates live indicator on drag.
 */
function onDragOver(event: DragEvent): void {
  if (!isActive || !activeSession) return
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "copy"
  }

  const indicatorStyle =
    currentConfig.indicatorStyle ??
    (currentConfig.showIndicator ? "radial" : "none")

  const deltaX = event.clientX - activeSession.startX
  const deltaY = event.clientY - activeSession.startY
  const distance = Math.hypot(deltaX, deltaY)

  if (indicatorStyle === "radial") {
    let activeDirection: DragDirection | null = null
    let isExceeded = false

    if (distance > MAX_DRAG_DISTANCE) {
      isExceeded = true
    } else if (distance >= MIN_DRAG_DISTANCE) {
      activeDirection = getRadialDirection(deltaX, deltaY)
    }

    updateRadialIndicator(
      activeSession.startX,
      activeSession.startY,
      activeDirection,
      activeSession.type,
      currentConfig,
      isExceeded
    )
  } else if (indicatorStyle === "badge") {
    if (distance >= MIN_DRAG_DISTANCE && distance <= MAX_DRAG_DISTANCE) {
      const direction = getDragDirection(deltaX, deltaY)
      const action = getTargetAction(currentConfig, activeSession.type, direction)

      if (action === "none") {
        hideIndicator(true)
        return
      }

      const { label, icon, theme } = getActionDisplay(action, activeSession.type)
      updateBadgeIndicator(
        event.clientX,
        event.clientY,
        label,
        icon,
        currentConfig,
        theme
      )
    } else {
      hideIndicator(true)
    }
  } else {
    // "none" indicator style: suppress visuals completely
    hideIndicator(true)
  }
}

/**
 * Calculates vector distance, determines direction, and dispatches configured action.
 */
async function onDragEnd(event: DragEvent): Promise<void> {
  const chosenRadialDirection = getCurrentRadialDirection()
  hideIndicator(true)
  if (!isActive || !activeSession) return

  const deltaX = event.clientX - activeSession.startX
  const deltaY = event.clientY - activeSession.startY
  const distance = Math.hypot(deltaX, deltaY)

  const indicatorStyle =
    currentConfig.indicatorStyle ??
    (currentConfig.showIndicator ? "radial" : "none")

  let directionToExecute: DragDirection | null = null

  if (distance >= MIN_DRAG_DISTANCE && distance <= MAX_DRAG_DISTANCE) {
    if (indicatorStyle === "radial") {
      directionToExecute =
        chosenRadialDirection ?? getRadialDirection(deltaX, deltaY)
    } else {
      directionToExecute = getDragDirection(deltaX, deltaY)
    }
  }

  if (directionToExecute) {
    const action = getTargetAction(
      currentConfig,
      activeSession.type,
      directionToExecute
    )
    await executeSuperDragAction(activeSession, action)
  }

  activeSession = null
}

/**
 * Hot updates runtime Super Drag config.
 */
export function updateSuperDragConfig(config?: Partial<SuperDragConfig>): void {
  if (!config) return
  currentConfig = { ...currentConfig, ...config }
}

/**
 * Activates the Super Drag event listeners.
 */
export function activate(config?: SuperDragConfig): void {
  if (config) {
    updateSuperDragConfig(config)
  }

  if (isActive || typeof window === "undefined") return
  isActive = true

  window.addEventListener("dragstart", onDragStart, true)
  window.addEventListener("dragover", onDragOver, true)
  window.addEventListener("dragend", onDragEnd, true)
}

/**
 * Deactivates the Super Drag event listeners and cleans up session state.
 */
export function deactivate(): void {
  if (!isActive || typeof window === "undefined") return
  isActive = false

  window.removeEventListener("dragstart", onDragStart, true)
  window.removeEventListener("dragover", onDragOver, true)
  window.removeEventListener("dragend", onDragEnd, true)

  destroyIndicator()
  activeSession = null
}
