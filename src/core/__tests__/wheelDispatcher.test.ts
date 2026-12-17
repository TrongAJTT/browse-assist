import { afterEach, describe, expect, it, vi } from "vitest"

import {
  registerWheelSubscriber,
  unregisterWheelSubscriber
} from "../wheelDispatcher"

describe("wheelDispatcher", () => {
  const registeredIds: string[] = []

  function register(
    sub: Parameters<typeof registerWheelSubscriber>[0]
  ): void {
    registeredIds.push(sub.id)
    registerWheelSubscriber(sub)
  }

  afterEach(() => {
    for (const id of registeredIds) {
      unregisterWheelSubscriber(id)
    }
    registeredIds.length = 0
    vi.restoreAllMocks()
  })

  it("evaluates subscribers in descending priority order and stops once consumed", () => {
    const order: string[] = []

    register({
      id: "low",
      priority: 10,
      handler: () => {
        order.push("low")
        return false
      }
    })
    register({
      id: "high",
      priority: 100,
      handler: () => {
        order.push("high")
        return true
      }
    })
    register({
      id: "mid",
      priority: 50,
      handler: () => {
        order.push("mid")
        return false
      }
    })

    const event = new WheelEvent("wheel", { deltaY: 100, cancelable: true })
    window.dispatchEvent(event)

    expect(order).toEqual(["high"])
    expect(event.defaultPrevented).toBe(true)
  })

  it("allows capture-phase consumers to block bubble-phase subscribers", () => {
    const calls: string[] = []

    register({
      id: "bubble-sub",
      priority: 10,
      phase: "bubble",
      handler: () => {
        calls.push("bubble")
        return true
      }
    })
    register({
      id: "capture-sub",
      priority: 50,
      phase: "capture",
      handler: () => {
        calls.push("capture")
        return true
      }
    })

    const target = document.createElement("div")
    document.body.appendChild(target)
    const event = new WheelEvent("wheel", {
      deltaY: 100,
      bubbles: true,
      cancelable: true
    })
    target.dispatchEvent(event)

    expect(calls).toEqual(["capture"])
    expect(event.defaultPrevented).toBe(true)
    target.remove()
  })

  it("lets bubble-phase subscribers observe child preventDefault() before running", () => {
    let sawDefaultPrevented = false
    const child = document.createElement("div")
    document.body.appendChild(child)
    child.addEventListener("wheel", (e) => e.preventDefault())

    register({
      id: "bubble-smart",
      priority: 10,
      phase: "bubble",
      handler: (event) => {
        sawDefaultPrevented = event.defaultPrevented
        return !event.defaultPrevented
      }
    })

    const event = new WheelEvent("wheel", {
      deltaY: 100,
      bubbles: true,
      cancelable: true
    })
    child.dispatchEvent(event)

    expect(sawDefaultPrevented).toBe(true)
    child.remove()
  })

  it("moves subscriber between bubble and capture phases when re-registered with same id", () => {
    const child = document.createElement("div")
    document.body.appendChild(child)
    const calls: string[] = []
    child.addEventListener("wheel", () => calls.push("child"))

    register({
      id: "dynamic",
      priority: 10,
      phase: "bubble",
      handler: () => {
        calls.push("subscriber")
        return true
      }
    })

    child.dispatchEvent(
      new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true })
    )
    expect(calls).toEqual(["child", "subscriber"])

    calls.length = 0
    register({
      id: "dynamic",
      priority: 10,
      phase: "capture",
      handler: () => {
        calls.push("subscriber")
        return true
      }
    })

    child.dispatchEvent(
      new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true })
    )
    expect(calls).toEqual(["subscriber"])
    child.remove()
  })

  it("continues dispatching remaining subscribers when one throws an error", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const fallbackHandler = vi.fn(() => true)

    register({
      id: "broken",
      priority: 100,
      handler: () => {
        throw new Error("boom")
      }
    })
    register({
      id: "fallback",
      priority: 10,
      handler: fallbackHandler
    })

    const event = new WheelEvent("wheel", { deltaY: 100, cancelable: true })
    window.dispatchEvent(event)

    expect(errorSpy).toHaveBeenCalled()
    expect(fallbackHandler).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })
})
