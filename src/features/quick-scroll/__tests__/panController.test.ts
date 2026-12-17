import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createPanController } from "../panController"
import type { PanOverlayController } from "../panOverlay"
import { PAN_HOLD_THRESHOLD_MS } from "../panPhysics"

function dispatchPointerEvent(
  target: EventTarget,
  type: string,
  {
    button = 0,
    clientX = 0,
    clientY = 0,
    pointerId = 1
  }: {
    button?: number
    clientX?: number
    clientY?: number
    pointerId?: number
  } = {}
): MouseEvent {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button,
    clientX,
    clientY
  })
  Object.defineProperty(event, "pointerId", { value: pointerId })
  target.dispatchEvent(event)
  return event
}

describe("quick-scroll panController", () => {
  let container: HTMLDivElement
  let overlay: PanOverlayController
  let scrollByMock: ReturnType<typeof vi.fn<(dx: number, dy: number) => void>>
  let onPanStartMock: ReturnType<typeof vi.fn<() => void>>
  let onPanEndMock: ReturnType<typeof vi.fn<() => void>>
  let enabled = true
  let canStart = true

  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) =>
      window.setTimeout(() => cb(Date.now()), 16)
    )
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      window.clearTimeout(id)
    })
    enabled = true
    canStart = true

    container = document.createElement("div")
    container.getBoundingClientRect = () =>
      ({
        top: 360,
        left: 740,
        width: 48,
        height: 80,
        right: 788,
        bottom: 440,
        x: 740,
        y: 360,
        toJSON: () => ({})
      }) as DOMRect
    document.body.appendChild(container)

    overlay = {
      show: vi.fn(),
      update: vi.fn(),
      hide: vi.fn(),
      destroy: vi.fn()
    }
    scrollByMock = vi.fn<(dx: number, dy: number) => void>()
    onPanStartMock = vi.fn<() => void>()
    onPanEndMock = vi.fn<() => void>()
  })

  afterEach(() => {
    document.body.innerHTML = ""
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  function mountController() {
    return createPanController({
      container,
      overlay,
      isEnabled: () => enabled,
      canStart: () => canStart,
      getEdge: () => "right",
      getAriaLabel: () => "Pan autoscroll zone",
      scrollBy: scrollByMock,
      onPanStart: onPanStartMock,
      onPanEnd: onPanEndMock
    })
  }

  it("does not enter pan mode on quick left click and lets click propagate", () => {
    const controller = mountController()
    const clickSpy = vi.fn()
    container.addEventListener("click", clickSpy)

    dispatchPointerEvent(container, "pointerdown", {
      button: 0,
      clientX: 764,
      clientY: 380
    })
    vi.advanceTimersByTime(50)
    dispatchPointerEvent(window, "pointerup", {
      button: 0,
      clientX: 764,
      clientY: 380
    })

    expect(overlay.show).not.toHaveBeenCalled()
    expect(controller.isActive()).toBe(false)

    container.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    )
    expect(clickSpy).toHaveBeenCalledTimes(1)

    controller.destroy()
  })

  it("activates pan mode after hold threshold, scrolls bidirectionally, and suppresses trailing click", () => {
    const controller = mountController()
    const clickSpy = vi.fn()
    container.addEventListener("click", clickSpy)

    // Hold on upper part (clientY = 380, originY = 400 -> deltaY = -20)
    dispatchPointerEvent(container, "pointerdown", {
      button: 0,
      clientX: 764,
      clientY: 380
    })
    vi.advanceTimersByTime(PAN_HOLD_THRESHOLD_MS)

    expect(controller.isActive()).toBe(true)
    expect(overlay.show).toHaveBeenCalledTimes(1)
    expect(onPanStartMock).toHaveBeenCalledTimes(1)
    expect(container.classList.contains("qs-pan-active")).toBe(true)

    // Advance animation frames to scroll upward (negative dy)
    vi.advanceTimersByTime(80)
    expect(scrollByMock).toHaveBeenCalled()
    const firstCallDy = scrollByMock.mock.calls[0][1] as number
    expect(firstCallDy).toBeLessThan(0)

    // Drag downward past center (clientY = 480 -> deltaY = +80)
    scrollByMock.mockClear()
    dispatchPointerEvent(window, "pointermove", {
      button: 0,
      clientX: 764,
      clientY: 480
    })
    vi.advanceTimersByTime(80)
    expect(scrollByMock).toHaveBeenCalled()
    const downCallDy = scrollByMock.mock.calls[0][1] as number
    expect(downCallDy).toBeGreaterThan(0)

    // Release pointer -> hides overlay and coasts down to idle
    dispatchPointerEvent(window, "pointerup", {
      button: 0,
      clientX: 764,
      clientY: 480
    })
    expect(overlay.hide).toHaveBeenCalled()
    expect(container.classList.contains("qs-pan-active")).toBe(false)

    // Trailing click from mouse release must be suppressed
    container.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    )
    expect(clickSpy).not.toHaveBeenCalled()

    // Let coasting decay naturally
    vi.advanceTimersByTime(1000)
    expect(controller.isActive()).toBe(false)
    expect(onPanEndMock).toHaveBeenCalledTimes(1)

    controller.destroy()
  })

  it("ignores right-click and cancels cleanly on Escape or wheel during coasting", () => {
    const controller = mountController()

    // Right-click should never trigger pan
    dispatchPointerEvent(container, "pointerdown", {
      button: 2,
      clientX: 764,
      clientY: 380
    })
    vi.advanceTimersByTime(PAN_HOLD_THRESHOLD_MS + 50)
    expect(controller.isActive()).toBe(false)

    // Enter pan via drag threshold (> 5px)
    dispatchPointerEvent(container, "pointerdown", {
      button: 0,
      clientX: 764,
      clientY: 400
    })
    dispatchPointerEvent(window, "pointermove", {
      button: 0,
      clientX: 764,
      clientY: 430
    })
    expect(controller.isActive()).toBe(true)

    // Escape cancels immediately
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    expect(controller.isActive()).toBe(false)
    expect(onPanEndMock).toHaveBeenCalledTimes(1)

    // Enter pan again, release to coast, then interrupt with wheel
    dispatchPointerEvent(container, "pointerdown", {
      button: 0,
      clientX: 764,
      clientY: 400
    })
    dispatchPointerEvent(window, "pointermove", {
      button: 0,
      clientX: 764,
      clientY: 460
    })
    dispatchPointerEvent(window, "pointerup", {
      button: 0,
      clientX: 764,
      clientY: 460
    })
    expect(controller.isActive()).toBe(true)

    window.dispatchEvent(new Event("wheel"))
    expect(controller.isActive()).toBe(false)

    controller.destroy()
  })
})
