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

  it("detects subsequent videos inside multi-video feed containers (TikTok/Reels) even when the first video is off-screen", () => {
    const feed = document.createElement("div")
    feed.setAttribute("role", "region")

    const offscreenVideo = document.createElement("video")
    mockRect(offscreenVideo, { left: 0, top: -900, width: 420, height: 740 })

    const activeVideo = document.createElement("video")
    mockRect(activeVideo, { left: 200, top: 20, width: 420, height: 740 })

    const overlayShield = document.createElement("div")

    feed.appendChild(offscreenVideo)
    feed.appendChild(activeVideo)
    feed.appendChild(overlayShield)
    document.body.appendChild(feed)

    document.elementsFromPoint = vi.fn(() => [
      overlayShield,
      feed,
      document.body,
      document.documentElement
    ])

    const found = findVideoAtCoordinates({
      clientX: 350,
      clientY: 300,
      target: overlayShield
    })

    expect(found).toBe(activeVideo)
  })

  it("prefers the actively playing video when multiple feed videos overlap at the cursor", () => {
    const feed = document.createElement("div")

    const pausedVideo = document.createElement("video")
    mockRect(pausedVideo, { left: 100, top: 10, width: 420, height: 740 })
    Object.defineProperty(pausedVideo, "paused", {
      value: true,
      configurable: true
    })

    const playingVideo = document.createElement("video")
    mockRect(playingVideo, { left: 100, top: 10, width: 420, height: 740 })
    Object.defineProperty(playingVideo, "paused", {
      value: false,
      configurable: true
    })

    const overlayShield = document.createElement("div")
    feed.appendChild(pausedVideo)
    feed.appendChild(playingVideo)
    feed.appendChild(overlayShield)
    document.body.appendChild(feed)

    document.elementsFromPoint = vi.fn(() => [overlayShield, feed])

    expect(
      findVideoAtCoordinates({
        clientX: 250,
        clientY: 250,
        target: overlayShield
      })
    ).toBe(playingVideo)
  })

  it("prefers a newly playing feed video over a paused lastKnownHoveredVideo", () => {
    const oldVideo = document.createElement("video")
    mockRect(oldVideo, { left: 100, top: 10, width: 400, height: 200 })
    Object.defineProperty(oldVideo, "paused", {
      value: false,
      configurable: true
    })

    const nextVideo = document.createElement("video")
    mockRect(nextVideo, { left: 100, top: 150, width: 400, height: 500 })
    Object.defineProperty(nextVideo, "paused", {
      value: true,
      configurable: true
    })

    document.body.appendChild(oldVideo)
    document.body.appendChild(nextVideo)
    document.elementsFromPoint = vi.fn(() => [oldVideo])

    expect(
      findVideoAtCoordinates({ clientX: 200, clientY: 100, target: oldVideo })
    ).toBe(oldVideo)

    // User scrolls feed: oldVideo is now paused & mostly scrolled away, nextVideo is playing
    mockRect(oldVideo, { left: 100, top: -180, width: 400, height: 200 })
    Object.defineProperty(oldVideo, "paused", {
      value: true,
      configurable: true
    })
    Object.defineProperty(nextVideo, "paused", {
      value: false,
      configurable: true
    })

    expect(findBestActiveVideo()).toBe(nextVideo)
  })

  it("falls back to light-DOM <video> hit-testing when a body-level portal overlay covers the video", () => {
    const appRoot = document.createElement("div")
    const video = document.createElement("video")
    mockRect(video, { left: 200, top: 40, width: 420, height: 740 })
    appRoot.appendChild(video)

    const bodyPortalOverlay = document.createElement("div")
    document.body.appendChild(appRoot)
    document.body.appendChild(bodyPortalOverlay)

    const bodyQuerySpy = vi.spyOn(document.body, "querySelector")

    document.elementsFromPoint = vi.fn(() => [
      bodyPortalOverlay,
      document.body,
      document.documentElement
    ])

    const found = findVideoAtCoordinates({
      clientX: 350,
      clientY: 300,
      target: bodyPortalOverlay
    })

    expect(found).toBe(video)
    expect(bodyQuerySpy).not.toHaveBeenCalled()
  })

  it("prefers a newly playing feed video over a paused focused container video", () => {
    const container = document.createElement("div")
    container.className = "video-player"

    const pausedFocusedVideo = document.createElement("video")
    mockRect(pausedFocusedVideo, { left: 0, top: 0, width: 400, height: 300 })
    Object.defineProperty(pausedFocusedVideo, "paused", {
      value: true,
      configurable: true
    })

    const focusButton = document.createElement("button")
    container.appendChild(pausedFocusedVideo)
    container.appendChild(focusButton)

    const playingFeedVideo = document.createElement("video")
    mockRect(playingFeedVideo, { left: 0, top: 100, width: 400, height: 600 })
    Object.defineProperty(playingFeedVideo, "paused", {
      value: false,
      configurable: true
    })

    document.body.appendChild(container)
    document.body.appendChild(playingFeedVideo)
    focusButton.focus()

    expect(findBestActiveVideo()).toBe(playingFeedVideo)
  })

  it("detects canvas-composited opacity:0 videos when loaded and active (TikTok player)", () => {
    const wrapper = document.createElement("div")
    const video = document.createElement("video")
    const canvas = document.createElement("canvas")
    mockRect(video, { left: 256, top: 320, width: 853, height: 480 })
    video.style.opacity = "0"
    Object.defineProperty(video, "readyState", { value: 4, configurable: true })
    Object.defineProperty(video, "paused", { value: false, configurable: true })

    wrapper.appendChild(video)
    wrapper.appendChild(canvas)
    document.body.appendChild(wrapper)

    document.elementsFromPoint = vi.fn(() => [canvas, wrapper])

    expect(
      findVideoAtCoordinates({
        clientX: 500,
        clientY: 500,
        target: canvas
      })
    ).toBe(video)

    // Also works when paused mid-playback (currentTime > 0)
    Object.defineProperty(video, "paused", { value: true, configurable: true })
    Object.defineProperty(video, "currentTime", {
      value: 12.5,
      configurable: true
    })
    clearLastKnownHoveredVideo()
    expect(findBestActiveVideo()).toBe(video)
  })

  it("still rejects inert hidden opacity:0 preload videos", () => {
    const video = document.createElement("video")
    mockRect(video, { left: 100, top: 100, width: 640, height: 360 })
    video.style.opacity = "0"
    Object.defineProperty(video, "readyState", { value: 0, configurable: true })
    Object.defineProperty(video, "paused", { value: true, configurable: true })
    Object.defineProperty(video, "currentTime", { value: 0, configurable: true })
    document.body.appendChild(video)

    document.elementsFromPoint = vi.fn(() => [video])

    expect(
      findVideoAtCoordinates({
        clientX: 200,
        clientY: 200,
        target: video
      })
    ).toBeNull()
    expect(findBestActiveVideo()).toBeNull()
  })
})
