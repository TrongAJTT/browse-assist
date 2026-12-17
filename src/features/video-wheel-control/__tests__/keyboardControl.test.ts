import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG } from "~core/types"
import { clearLastKnownHoveredVideo } from "~core/videoDetector"
import {
  activateKeyboardControl,
  deactivateKeyboardControl
} from "../keyboardControl"

interface MockVideoOptions {
  currentTime?: number
  duration?: number
  readyState?: number
  paused?: boolean
  rect?: Partial<DOMRect>
}

function createVideo({
  currentTime = 20,
  duration = 100,
  readyState = 4,
  paused = true,
  rect = {}
}: MockVideoOptions = {}): HTMLVideoElement {
  const video = document.createElement("video")
  Object.defineProperty(video, "readyState", {
    value: readyState,
    configurable: true
  })
  Object.defineProperty(video, "duration", {
    value: duration,
    configurable: true
  })
  Object.defineProperty(video, "paused", {
    value: paused,
    configurable: true
  })
  video.currentTime = currentTime
  video.getBoundingClientRect = () =>
    ({
      width: 640,
      height: 360,
      top: 10,
      left: 10,
      right: 650,
      bottom: 370,
      ...rect
    }) as DOMRect
  document.body.appendChild(video)
  return video
}

describe("video-wheel-control keyboardControl (0-9 number seek & boost)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ""
    clearLastKnownHoveredVideo()
  })

  afterEach(() => {
    deactivateKeyboardControl()
    vi.restoreAllMocks()
  })

  it("seeks to 0%-90% when pressing 0-9 without modifiers", () => {
    const video = createVideo({ duration: 200, currentTime: 50 })
    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableNumberSeek: true,
      showOsd: false
    })

    const cases: Array<[string, number]> = [
      ["0", 0],
      ["1", 20],
      ["5", 100],
      ["9", 180]
    ]

    for (const [key, expectedTime] of cases) {
      const ev = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true
      })
      window.dispatchEvent(ev)
      expect(video.currentTime).toBe(expectedTime)
      expect(ev.defaultPrevented).toBe(true)
    }
  })

  it("ignores number keys when Ctrl/Alt/Shift/Meta modifiers are held", () => {
    const video = createVideo({ duration: 100, currentTime: 25 })
    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableNumberSeek: true,
      showOsd: false
    })

    const modifiers: Array<Partial<KeyboardEventInit>> = [
      { ctrlKey: true },
      { altKey: true },
      { shiftKey: true },
      { metaKey: true }
    ]

    for (const mod of modifiers) {
      const ev = new KeyboardEvent("keydown", {
        key: "5",
        bubbles: true,
        cancelable: true,
        ...mod
      })
      window.dispatchEvent(ev)
      expect(video.currentTime).toBe(25)
      expect(ev.defaultPrevented).toBe(false)
    }
  })

  it("ignores number keys when focus is inside input, textarea, select, contentEditable, or Shadow DOM input", () => {
    const video = createVideo({ duration: 100, currentTime: 33 })
    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableNumberSeek: true,
      showOsd: false
    })

    const input = document.createElement("input")
    const textarea = document.createElement("textarea")
    const select = document.createElement("select")
    const editable = document.createElement("div")
    Object.defineProperty(editable, "isContentEditable", {
      value: true,
      configurable: true
    })

    const shadowHost = document.createElement("div")
    const shadow = shadowHost.attachShadow({ mode: "open" })
    const shadowInput = document.createElement("input")
    shadow.appendChild(shadowInput)

    document.body.append(input, textarea, select, editable, shadowHost)

    for (const target of [input, textarea, select, editable, shadowInput]) {
      const ev = new KeyboardEvent("keydown", {
        key: "7",
        bubbles: true,
        cancelable: true,
        composed: true
      })
      target.dispatchEvent(ev)
      expect(video.currentTime).toBe(33)
      expect(ev.defaultPrevented).toBe(false)
    }
  })

  it("ignores non-seekable videos (livestream Infinity, NaN, 0 duration, or readyState 0)", () => {
    const cases: MockVideoOptions[] = [
      { duration: Number.POSITIVE_INFINITY, currentTime: 10 },
      { duration: Number.NaN, currentTime: 10 },
      { duration: 0, currentTime: 10 },
      { duration: 100, readyState: 0, currentTime: 10 }
    ]

    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableNumberSeek: true,
      showOsd: false
    })

    for (const opts of cases) {
      document.body.innerHTML = ""
      const video = createVideo(opts)
      const ev = new KeyboardEvent("keydown", {
        key: "4",
        bubbles: true,
        cancelable: true
      })
      window.dispatchEvent(ev)
      expect(video.currentTime).toBe(10)
      expect(ev.defaultPrevented).toBe(false)
    }
  })

  it("respects enableNumberSeek flag and works independently of enableSeek (wheel seek)", () => {
    const video = createVideo({ duration: 100, currentTime: 10 })

    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableSeek: false,
      enableNumberSeek: true,
      showOsd: false
    })
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "6", bubbles: true, cancelable: true })
    )
    expect(video.currentTime).toBe(60)

    deactivateKeyboardControl()
    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableSeek: true,
      enableNumberSeek: false,
      showOsd: false
    })
    const disabledEv = new KeyboardEvent("keydown", {
      key: "2",
      bubbles: true,
      cancelable: true
    })
    window.dispatchEvent(disabledEv)
    expect(video.currentTime).toBe(60)
    expect(disabledEv.defaultPrevented).toBe(false)
  })

  it("prioritizes playing visible video over paused or offscreen videos", () => {
    const offscreen = createVideo({
      duration: 100,
      currentTime: 5,
      paused: false,
      rect: { top: -500, bottom: -100, left: 0, right: 640 }
    })
    const largePaused = createVideo({
      duration: 100,
      currentTime: 5,
      paused: true,
      rect: { top: 0, left: 0, width: 800, height: 500, right: 800, bottom: 500 }
    })
    const playingVisible = createVideo({
      duration: 100,
      currentTime: 5,
      paused: false,
      rect: { top: 10, left: 10, width: 400, height: 225, right: 410, bottom: 235 }
    })

    activateKeyboardControl({
      ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
      enableNumberSeek: true,
      showOsd: false
    })

    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "8", bubbles: true, cancelable: true })
    )

    expect(offscreen.currentTime).toBe(5)
    expect(largePaused.currentTime).toBe(5)
    expect(playingVisible.currentTime).toBe(80)
  })
})
