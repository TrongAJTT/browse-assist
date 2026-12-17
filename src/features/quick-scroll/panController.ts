/**
 * Pointer gesture state machine & rAF scroll loop for Quick Scroll Hold-to-Pan Autoscroll.
 */

import type { PanOverlayController } from "./panOverlay"
import {
  computePanMetrics,
  computePanSample,
  PAN_DRAG_THRESHOLD_PX,
  PAN_HOLD_THRESHOLD_MS,
  PAN_STOP_VELOCITY_PX_PER_SEC,
  stepCoastVelocity,
  type PanMetrics
} from "./panPhysics"

type PanPhase = "idle" | "pending" | "panning" | "coasting"

export interface PanControllerOptions {
  container: HTMLElement
  overlay: PanOverlayController
  isEnabled: () => boolean
  canStart: () => boolean
  getEdge: () => "left" | "right"
  getAriaLabel: () => string
  scrollBy: (dx: number, dy: number) => void
  getScrollY?: () => number
  onPanStart?: () => void
  onPanEnd?: () => void
}

export interface PanController {
  isActive: () => boolean
  cancel: () => void
  destroy: () => void
}

const CLICK_SUPPRESS_TIMEOUT_MS = 400
const MAX_FRAME_DT_SEC = 0.05

/**
 * Attaches left-button press-and-hold pan autoscroll to a Quick Scroll container.
 */
export function createPanController(
  options: PanControllerOptions
): PanController {
  const { container, overlay } = options

  let phase: PanPhase = "idle"
  let activePointerId: number | null = null
  let holdTimer: ReturnType<typeof setTimeout> | null = null
  let clickSuppressTimer: ReturnType<typeof setTimeout> | null = null
  let rafId: number | null = null
  let lastFrameMs = 0

  let startX = 0
  let startY = 0
  let latestClientY = 0
  let panMetrics: PanMetrics | null = null
  let currentVelocity = 0
  let scrollRemainder = 0
  let suppressNextClick = false

  const clearHoldTimer = (): void => {
    if (holdTimer !== null) {
      clearTimeout(holdTimer)
      holdTimer = null
    }
  }

  const clearClickSuppress = (): void => {
    suppressNextClick = false
    if (clickSuppressTimer !== null) {
      clearTimeout(clickSuppressTimer)
      clickSuppressTimer = null
    }
  }

  const scheduleClickSuppressReset = (): void => {
    clearClickSuppress()
    suppressNextClick = true
    clickSuppressTimer = setTimeout(() => {
      suppressNextClick = false
      clickSuppressTimer = null
    }, CLICK_SUPPRESS_TIMEOUT_MS)
  }

  const stopRaf = (): void => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  const detachActiveWindowListeners = (): void => {
    window.removeEventListener("pointermove", handleWindowPointerMove, {
      capture: true
    })
    window.removeEventListener("pointerup", handleWindowPointerUp, {
      capture: true
    })
    window.removeEventListener("pointercancel", handleCancelEvent, {
      capture: true
    })
    window.removeEventListener("keydown", handleKeyDown, { capture: true })
    window.removeEventListener("blur", handleCancelEvent)
    document.removeEventListener("visibilitychange", handleVisibilityChange)
    window.removeEventListener("browse-assist:cancel-scroll", handleCancelEvent)
  }

  const detachCoastInterruptListeners = (): void => {
    window.removeEventListener("wheel", handleCoastInterrupt, {
      capture: true
    })
    window.removeEventListener("keydown", handleCoastInterrupt, {
      capture: true
    })
  }

  const finishInteraction = (): void => {
    const wasActive = phase === "panning" || phase === "coasting"
    clearHoldTimer()
    stopRaf()
    detachActiveWindowListeners()
    detachCoastInterruptListeners()
    overlay.hide()
    container.classList.remove("qs-pan-active")
    phase = "idle"
    activePointerId = null
    panMetrics = null
    currentVelocity = 0
    scrollRemainder = 0
    if (wasActive) {
      options.onPanEnd?.()
    }
  }

  const updatePanVelocity = (clientY: number): void => {
    if (!panMetrics) return
    const deltaY = clientY - panMetrics.originY
    const sample = computePanSample(deltaY, panMetrics)
    currentVelocity = sample.velocityPxPerSec
    overlay.update(sample)
  }

  const stepFrame = (nowMs: number): void => {
    if (phase !== "panning" && phase !== "coasting") {
      rafId = null
      return
    }

    const rawDtSec = lastFrameMs > 0 ? (nowMs - lastFrameMs) / 1000 : 1 / 60
    const dtSec = Math.min(MAX_FRAME_DT_SEC, Math.max(0, rawDtSec))
    lastFrameMs = nowMs

    if (phase === "coasting") {
      currentVelocity = stepCoastVelocity(currentVelocity, dtSec)
      if (currentVelocity === 0) {
        finishInteraction()
        return
      }
    }

    scrollRemainder += currentVelocity * dtSec
    const wholePixels = Math.trunc(scrollRemainder)
    if (wholePixels !== 0) {
      scrollRemainder -= wholePixels
      const prevY = options.getScrollY?.()
      options.scrollBy(0, wholePixels)
      if (phase === "coasting" && options.getScrollY && prevY !== undefined) {
        const nextY = options.getScrollY()
        if (nextY === prevY) {
          finishInteraction()
          return
        }
      }
    }

    rafId = requestAnimationFrame(stepFrame)
  }

  const enterPanning = (): void => {
    if (phase !== "pending") return
    clearHoldTimer()
    if (!options.isEnabled() || !options.canStart()) {
      finishInteraction()
      return
    }

    const rect = container.getBoundingClientRect()
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight || 800
    panMetrics = computePanMetrics(
      { top: rect.top, height: rect.height },
      viewportHeight
    )

    phase = "panning"
    scrollRemainder = 0
    lastFrameMs = 0
    options.onPanStart?.()
    container.classList.add("qs-pan-active")
    overlay.show({
      originY: panMetrics.originY,
      edge: options.getEdge(),
      ariaLabel: options.getAriaLabel()
    })
    updatePanVelocity(latestClientY)

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    window.addEventListener("blur", handleCancelEvent)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("browse-assist:cancel-scroll", handleCancelEvent)

    rafId = requestAnimationFrame(stepFrame)
  }

  const enterCoasting = (): void => {
    stopRaf()
    detachActiveWindowListeners()
    overlay.hide()
    container.classList.remove("qs-pan-active")
    activePointerId = null
    panMetrics = null
    scrollRemainder = 0

    if (Math.abs(currentVelocity) < PAN_STOP_VELOCITY_PX_PER_SEC) {
      phase = "idle"
      currentVelocity = 0
      options.onPanEnd?.()
      return
    }

    phase = "coasting"
    lastFrameMs = 0
    window.addEventListener("wheel", handleCoastInterrupt, {
      capture: true,
      passive: true
    })
    window.addEventListener("keydown", handleCoastInterrupt, { capture: true })
    window.addEventListener("browse-assist:cancel-scroll", handleCancelEvent)
    rafId = requestAnimationFrame(stepFrame)
  }

  function handleWindowPointerMove(moveEvent: PointerEvent): void {
    if (
      activePointerId !== null &&
      moveEvent.pointerId !== activePointerId
    ) {
      return
    }
    latestClientY = moveEvent.clientY

    if (phase === "pending") {
      const dist = Math.hypot(
        moveEvent.clientX - startX,
        moveEvent.clientY - startY
      )
      if (dist >= PAN_DRAG_THRESHOLD_PX) {
        enterPanning()
      }
      return
    }

    if (phase === "panning") {
      moveEvent.preventDefault()
      updatePanVelocity(moveEvent.clientY)
    }
  }

  function handleWindowPointerUp(upEvent: PointerEvent): void {
    if (upEvent.button !== 0) return
    if (
      activePointerId !== null &&
      upEvent.pointerId !== activePointerId
    ) {
      return
    }

    if (phase === "pending") {
      finishInteraction()
      return
    }

    if (phase === "panning") {
      upEvent.preventDefault()
      upEvent.stopPropagation()
      scheduleClickSuppressReset()
      enterCoasting()
    }
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      finishInteraction()
    }
  }

  function handleVisibilityChange(): void {
    if (document.hidden) {
      finishInteraction()
    }
  }

  function handleCancelEvent(): void {
    finishInteraction()
  }

  function handleCoastInterrupt(): void {
    if (phase === "coasting") {
      finishInteraction()
    }
  }

  const handleContainerPointerDown = (downEvent: PointerEvent): void => {
    if (downEvent.button !== 0) return
    if (!options.isEnabled() || !options.canStart()) return

    if (phase === "coasting") {
      finishInteraction()
    }
    if (phase !== "idle") return

    clearClickSuppress()
    phase = "pending"
    activePointerId = downEvent.pointerId
    startX = downEvent.clientX
    startY = downEvent.clientY
    latestClientY = downEvent.clientY

    holdTimer = setTimeout(enterPanning, PAN_HOLD_THRESHOLD_MS)

    window.addEventListener("pointermove", handleWindowPointerMove, {
      capture: true
    })
    window.addEventListener("pointerup", handleWindowPointerUp, {
      capture: true
    })
    window.addEventListener("pointercancel", handleCancelEvent, {
      capture: true
    })
  }

  const handleContainerClickCapture = (clickEvent: MouseEvent): void => {
    if (!suppressNextClick) return
    clearClickSuppress()
    clickEvent.preventDefault()
    clickEvent.stopPropagation()
    clickEvent.stopImmediatePropagation()
  }

  container.addEventListener("pointerdown", handleContainerPointerDown)
  container.addEventListener("click", handleContainerClickCapture, {
    capture: true
  })

  return {
    isActive: () => phase === "panning" || phase === "coasting",
    cancel: finishInteraction,
    destroy: () => {
      finishInteraction()
      clearClickSuppress()
      container.removeEventListener("pointerdown", handleContainerPointerDown)
      container.removeEventListener("click", handleContainerClickCapture, {
        capture: true
      })
    }
  }
}
