/**
 * Super Drag - Content Script Logic
 * Intercepts dragstart, dragover, and dragend events to trigger directional actions:
 * Supports 4 directions (up, down, left, right) configurable per target (text, link, image).
 */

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
import { extractDragTarget, isEditableElement } from "./targetExtractor"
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

function cancelActiveSession(): void {
  activeSession = null
  hideIndicator(true)
}

/**
 * Captures drag start coordinates and extracts link, image, or selected text.
 */
function onDragStart(event: DragEvent): void {
  if (!isActive || event.defaultPrevented) return

  if (isEditableElement(event.target)) {
    activeSession = null
    return
  }

  const extracted = extractDragTarget(event.target, currentConfig)
  if (!extracted) {
    activeSession = null
    return
  }

  activeSession = {
    startX: event.clientX,
    startY: event.clientY,
    ...extracted
  }
}

/**
 * Updates live indicator on drag.
 */
function onDragOver(event: DragEvent): void {
  if (!isActive || !activeSession) return

  if (isEditableElement(event.target)) {
    hideIndicator(true)
    return
  }

  activeSession.hadDragOver = true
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
  const displayTargetType = activeSession.resolvedUrl
    ? "link"
    : activeSession.type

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
      displayTargetType,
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

      const { label, icon, theme } = getActionDisplay(action, displayTargetType)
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

function onDrop(event: DragEvent): void {
  if (!isActive || !activeSession) return
  if (isEditableElement(event.target)) {
    cancelActiveSession()
  }
}

function onKeyDown(event: KeyboardEvent): void {
  if (!isActive || !activeSession) return
  if (event.key === "Escape") {
    cancelActiveSession()
  }
}

/**
 * Calculates vector distance, determines direction, and dispatches configured action.
 */
async function onDragEnd(event: DragEvent): Promise<void> {
  const chosenRadialDirection = getCurrentRadialDirection()
  hideIndicator(true)
  if (!isActive || !activeSession) return

  const session = activeSession
  activeSession = null

  // Chromium emits (0, 0) or dropEffect === "none" after dragover when drag is cancelled or leaves viewport
  if (event.clientX === 0 && event.clientY === 0) return
  if (session.hadDragOver && event.dataTransfer?.dropEffect === "none") return

  const deltaX = event.clientX - session.startX
  const deltaY = event.clientY - session.startY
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
      session.type,
      directionToExecute
    )
    await executeSuperDragAction(session, action)
  }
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
  window.addEventListener("drop", onDrop, true)
  window.addEventListener("dragend", onDragEnd, true)
  window.addEventListener("keydown", onKeyDown, true)
}

/**
 * Deactivates the Super Drag event listeners and cleans up session state.
 */
export function deactivate(): void {
  if (!isActive || typeof window === "undefined") return
  isActive = false

  window.removeEventListener("dragstart", onDragStart, true)
  window.removeEventListener("dragover", onDragOver, true)
  window.removeEventListener("drop", onDrop, true)
  window.removeEventListener("dragend", onDragEnd, true)
  window.removeEventListener("keydown", onKeyDown, true)

  destroyIndicator()
  activeSession = null
}
