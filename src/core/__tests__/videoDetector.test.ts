import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  clearLastKnownHoveredVideo,
  findBestActiveVideo,
  findVideoAtCoordinates
} from "~core/videoDetector"

function mockRect(
  el: Element,
  {
    left = 0,
    top = 0,
    width = 640,
    height = 360
  }: { left?: number; top?: number; width?: number; height?: number } = {}
) {
  el.getBoundingClientRect = () =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({})
    }) as DOMRect
}

describe("videoDetector", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    clearLastKnownHoveredVideo()
    document.body.innerHTML = ""
  })

  afterEach(() => {
    clearLastKnownHoveredVideo()
    vi.restoreAllMocks()
  })

  it("short-circuits without calling elementsFromPoint when page has no light-DOM or shadow videos", () => {
    const div = document.createElement("div")
    document.body.appendChild(div)

    const elementsFromPointMock = vi.fn(() => [])
    document.elementsFromPoint = elementsFromPointMock

    const result = findVideoAtCoordinates({
      clientX: 100,
      clientY: 100,
      target: div
    })

    expect(result).toBeNull()
    expect(elementsFromPointMock).not.toHaveBeenCalled()
  })

  it("skips querying documentElement/body inside elementsFromPoint while still penetrating overlay wrappers", () => {
    const wrapper = document.createElement("div")
    const video = document.createElement("video")
    mockRect(video, { left: 0, top: 0, width: 640, height: 360 })
    wrapper.appendChild(video)

    const overlay = document.createElement("div")
    document.body.appendChild(wrapper)
    document.body.appendChild(overlay)

    const docQuerySpy = vi.spyOn(document.documentElement, "querySelector")
    const bodyQuerySpy = vi.spyOn(document.body, "querySelector")

    document.elementsFromPoint = vi.fn(() => [
      overlay,
      wrapper,
      document.body,
      document.documentElement
    ])

    const result = findVideoAtCoordinates({
      clientX: 100,
      clientY: 100,
      target: overlay
    })

    expect(result).toBe(video)
    expect(docQuerySpy).not.toHaveBeenCalled()
    expect(bodyQuerySpy).not.toHaveBeenCalled()
  })

  it("detects videos inside open ShadowRoot", () => {
    const host = document.createElement("custom-player")
    const shadow = host.attachShadow({ mode: "open" })
    const video = document.createElement("video")
    mockRect(video, { left: 10, top: 10, width: 400, height: 225 })
    Object.defineProperty(video, "paused", { value: false, configurable: true })
    shadow.appendChild(video)
    document.body.appendChild(host)

    document.elementsFromPoint = vi.fn(() => [host, document.body])

    const foundByCoords = findVideoAtCoordinates({
      clientX: 50,
      clientY: 50,
      target: host
    })
    expect(foundByCoords).toBe(video)

    clearLastKnownHoveredVideo()
    expect(findBestActiveVideo()).toBe(video)
  })

  it("avoids full-document wildcard querySelectorAll('*') when an eligible light-DOM video exists", () => {
    const video = document.createElement("video")
    mockRect(video, { left: 0, top: 0, width: 640, height: 360 })
    Object.defineProperty(video, "paused", { value: false, configurable: true })
    document.body.appendChild(video)

    const queryAllSpy = vi.spyOn(document, "querySelectorAll")

    expect(findBestActiveVideo()).toBe(video)
    expect(queryAllSpy).not.toHaveBeenCalledWith("*")
  })
})
