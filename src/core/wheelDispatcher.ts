/**
 * Central Wheel Decision Dispatcher
 *
 * Coordinates wheel event handlers across features (Video Wheel Control,
 * Mouse Pin-to-Zoom, Smooth Scroll) to prevent race conditions, multiple handlers,
 * and unintentional conflicting triggers.
 *
 * Pattern: Chain of Responsibility (GoF) with Priority Ordering.
 */

export type WheelDecisionHandler = (event: WheelEvent) => boolean

export type WheelEventPhase = "capture" | "bubble"

export interface WheelSubscriber {
  id: string
  /**
   * Higher priority numbers are evaluated first within the same phase.
   * e.g.:
   * 150: Image Hover Preview (scroll-to-pin / zoom)
   * 100: Contextual media interventions (Video Wheel Control)
   * 50: Page modification actions (Mouse Pin-to-Zoom)
   * 10: General navigation / smoothing (Smooth Scroll)
   */
  priority: number
  /**
   * Event phase to attach on `window`. Defaults to `"capture"`.
   * Use `"bubble"` when page handlers (e.g. canvases, maps) should get first chance
   * to call `event.preventDefault()` before this subscriber runs.
   */
  phase?: WheelEventPhase
  handler: WheelDecisionHandler
}

const captureSubscribers: WheelSubscriber[] = []
const bubbleSubscribers: WheelSubscriber[] = []
let isCaptureListening = false
let isBubbleListening = false

function dispatchPhase(
  event: WheelEvent,
  list: WheelSubscriber[],
  phase: WheelEventPhase
): void {
  for (const subscriber of list) {
    try {
      const handled = subscriber.handler(event)
      if (handled) {
        event.preventDefault()
        if (phase === "capture") {
          // Capture consumers own the event exclusively and halt page/bubble listeners.
          event.stopPropagation()
          event.stopImmediatePropagation()
        }
        return
      }
    } catch (err) {
      console.error(
        `[Browse Assist] Wheel subscriber '${subscriber.id}' error:`,
        err
      )
    }
  }
}

function onCaptureWheel(event: WheelEvent): void {
  dispatchPhase(event, captureSubscribers, "capture")
}

function onBubbleWheel(event: WheelEvent): void {
  dispatchPhase(event, bubbleSubscribers, "bubble")
}

function syncListeners(): void {
  if (typeof window === "undefined") return

  if (!isCaptureListening && captureSubscribers.length > 0) {
    window.addEventListener("wheel", onCaptureWheel, {
      capture: true,
      passive: false
    })
    isCaptureListening = true
  } else if (isCaptureListening && captureSubscribers.length === 0) {
    window.removeEventListener("wheel", onCaptureWheel, { capture: true })
    isCaptureListening = false
  }

  if (!isBubbleListening && bubbleSubscribers.length > 0) {
    window.addEventListener("wheel", onBubbleWheel, {
      capture: false,
      passive: false
    })
    isBubbleListening = true
  } else if (isBubbleListening && bubbleSubscribers.length === 0) {
    window.removeEventListener("wheel", onBubbleWheel, { capture: false })
    isBubbleListening = false
  }
}

function removeFromList(list: WheelSubscriber[], id: string): void {
  const idx = list.findIndex((s) => s.id === id)
  if (idx !== -1) {
    list.splice(idx, 1)
  }
}

/**
 * Registers or updates a subscriber in the wheel dispatcher.
 */
export function registerWheelSubscriber(subscriber: WheelSubscriber): void {
  const phase: WheelEventPhase = subscriber.phase ?? "capture"
  removeFromList(captureSubscribers, subscriber.id)
  removeFromList(bubbleSubscribers, subscriber.id)

  const targetList = phase === "capture" ? captureSubscribers : bubbleSubscribers
  targetList.push({ ...subscriber, phase })
  // Sort descending: highest priority first
  targetList.sort((a, b) => b.priority - a.priority)

  syncListeners()
}

/**
 * Removes a subscriber by ID. Cleans up global window listeners if no subscribers remain.
 */
export function unregisterWheelSubscriber(id: string): void {
  removeFromList(captureSubscribers, id)
  removeFromList(bubbleSubscribers, id)
  syncListeners()
}
