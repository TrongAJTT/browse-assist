/**
 * Shared Video Element Detection Utilities
 * Provides resilient, multi-layered DOM penetration to detect video elements under cursor
 * across complex players (YouTube, Facebook, X/Twitter, TikTok, Netflix, custom web players).
 */

let lastKnownHoveredVideo: HTMLVideoElement | null = null

/**
 * Common selectors for player containers that wrap `<video>` elements.
 */
const PLAYER_CONTAINER_SELECTORS = [
  ".html5-video-player",
  ".video-player",
  "[data-player]",
  ".player-container",
  "video-player",
  "[data-testid*='video']",
  "[aria-label*='video']",
  "div[role='region']"
].join(", ")

export interface FindVideoOptions {
  clientX: number
  clientY: number
  target?: EventTarget | null
  minWidth?: number
  minHeight?: number
}

/**
 * Finds the target HTMLVideoElement under the cursor using a multi-layer penetration strategy.
 *
 * Strategy:
 * 1. Direct `<video>` element target.
 * 2. Child `<video>` within event target (light DOM).
 * 3. Nearest player container or parent tree lookup (light DOM).
 * 4. Multi-layer depth scan via `document.elementsFromPoint` (bypasses transparent click-shields & Shadow DOM hosts).
 */
export function findVideoAtCoordinates({
  clientX,
  clientY,
  target,
  minWidth = 0,
  minHeight = 0
}: FindVideoOptions): HTMLVideoElement | null {
  const htmlTarget = target instanceof Element ? (target as HTMLElement) : null
  const lightVideos = document.getElementsByTagName("video")
  const hasLightDomVideo = lightVideos.length > 0

  // 1. Direct <video> tag (works for both light DOM and open Shadow DOM)
  if (htmlTarget && htmlTarget.tagName.toLowerCase() === "video") {
    const v = htmlTarget as HTMLVideoElement
    if (isVideoHitAtPoint(v, clientX, clientY, minWidth, minHeight)) {
      lastKnownHoveredVideo = v
      return v
    }
  }

  // Light DOM short-circuit: skip expensive selector/hit-test queries when no <video> exists
  // unless target is associated with a ShadowRoot that may encapsulate a player.
  const hasPotentialShadowVideo =
    htmlTarget !== null &&
    (Boolean(htmlTarget.shadowRoot) ||
      htmlTarget.getRootNode() instanceof ShadowRoot)

  if (!hasLightDomVideo && !hasPotentialShadowVideo) {
    return null
  }

  // 2 & 3. Child <video> or player container lookup (only meaningful when light DOM has videos)
  if (htmlTarget && hasLightDomVideo) {
    const directChild = findVideoInRoot(
      htmlTarget,
      clientX,
      clientY,
      minWidth,
      minHeight
    )
    if (directChild) {
      lastKnownHoveredVideo = directChild
      return directChild
    }

    const container = htmlTarget.closest(PLAYER_CONTAINER_SELECTORS)
    if (container) {
      const video = findVideoInRoot(
        container,
        clientX,
        clientY,
        minWidth,
        minHeight
      )
      if (video) {
        lastKnownHoveredVideo = video
        return video
      }
    }
  }

  // 4. Multi-layer depth scan via elementsFromPoint
  // Facebook, X (Twitter), and TikTok place transparent click-interception layers on top
  if (typeof document.elementsFromPoint === "function") {
    const elements = document.elementsFromPoint(clientX, clientY)
    for (const el of elements) {
      if (el.tagName.toLowerCase() === "video") {
        const v = el as HTMLVideoElement
        if (isVisibleAndValidSize(v, minWidth, minHeight)) {
          lastKnownHoveredVideo = v
          return v
        }
      }

      if (el.shadowRoot) {
        const shadowVideo = findVideoInRoot(
          el.shadowRoot,
          clientX,
          clientY,
          minWidth,
          minHeight
        )
        if (shadowVideo) {
          lastKnownHoveredVideo = shadowVideo
          return shadowVideo
        }
      }

      if (
        hasLightDomVideo &&
        el !== document.documentElement &&
        el !== document.body
      ) {
        const video = findVideoInRoot(
          el,
          clientX,
          clientY,
          minWidth,
          minHeight
        )
        if (video) {
          lastKnownHoveredVideo = video
          return video
        }
      }
    }
  }

  // 5. Fast light-DOM bounding-rect hit-test fallback
  // Covers sibling/fixed portal overlays mounted directly under document.body (e.g. TikTok/Reels)
  // using the live O(1) HTMLCollection without running querySelector on document.body.
  if (hasLightDomVideo) {
    const fallbackVideo = findVideoInList(
      lightVideos,
      clientX,
      clientY,
      minWidth,
      minHeight
    )
    if (fallbackVideo) {
      lastKnownHoveredVideo = fallbackVideo
      return fallbackVideo
    }
  }

  return null
}

/**
 * Finds the best matching `<video>` inside an Element or ShadowRoot whose bounds
 * contain `(clientX, clientY)` (handles multi-video feed containers such as TikTok/Reels).
 */
function findVideoInRoot(
  root: Element | ShadowRoot,
  clientX: number,
  clientY: number,
  minWidth: number,
  minHeight: number
): HTMLVideoElement | null {
  return findVideoInList(
    root.querySelectorAll("video"),
    clientX,
    clientY,
    minWidth,
    minHeight
  )
}

function findVideoInList(
  videos: ArrayLike<HTMLVideoElement>,
  clientX: number,
  clientY: number,
  minWidth: number,
  minHeight: number
): HTMLVideoElement | null {
  if (videos.length === 0) return null

  const hits: HTMLVideoElement[] = []
  for (let i = 0; i < videos.length; i++) {
    const video = videos[i]
    if (isVideoHitAtPoint(video, clientX, clientY, minWidth, minHeight)) {
      hits.push(video)
    }
  }

  if (hits.length === 0) return null
  if (hits.length === 1) return hits[0]

  const playing = hits.filter((v) => !v.paused && !v.ended)
  const pool = playing.length > 0 ? playing : hits
  pool.sort((a, b) => getVisibleViewportArea(b) - getVisibleViewportArea(a))
  return pool[0]
}

/**
 * Checks if a video meets size/visibility requirements and contains (x, y)
 * using a single getBoundingClientRect() measurement.
 */
function isVideoHitAtPoint(
  video: HTMLVideoElement,
  clientX: number,
  clientY: number,
  minWidth: number,
  minHeight: number
): boolean {
  const rect = video.getBoundingClientRect()
  if (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  ) {
    return false
  }
  return isVisibleAndValidSize(video, minWidth, minHeight, rect)
}

/**
 * Some players (e.g. TikTok's canvas-composited player) keep the live `<video>`
 * at `opacity: 0` directly beneath a `<canvas>` rendering its frames.
 * Allow `opacity: 0` videos when loaded (`readyState >= 2`) and actively playing,
 * having playback progress, or paired with a sibling `<canvas>`, while still
 * rejecting inert hidden preload elements.
 */
function isActiveCanvasBackedVideo(video: HTMLVideoElement): boolean {
  if (video.readyState < 2) return false
  if (!video.paused && !video.ended) return true
  if (video.currentTime > 0) return true
  return Boolean(video.parentElement?.querySelector("canvas"))
}

/**
 * Checks if a video meets the minimum dimension requirements and is truly visible.
 */
function isVisibleAndValidSize(
  video: HTMLVideoElement,
  minWidth: number,
  minHeight: number,
  precomputedRect?: DOMRect
): boolean {
  const rect = precomputedRect ?? video.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return false
  if (minWidth > 0 && rect.width < minWidth) return false
  if (minHeight > 0 && rect.height < minHeight) return false

  // Ensure video is not completely outside viewport
  if (
    rect.bottom <= 0 ||
    rect.top >= window.innerHeight ||
    rect.right <= 0 ||
    rect.left >= window.innerWidth
  ) {
    return false
  }

  const style = window.getComputedStyle(video)
  if (style.display === "none" || style.visibility === "hidden") {
    return false
  }
  if (style.opacity === "0" && !isActiveCanvasBackedVideo(video)) {
    return false
  }

  return true
}

/**
 * Resets the cached last known hovered video.
 */
export function clearLastKnownHoveredVideo(): void {
  lastKnownHoveredVideo = null
}

/**
 * Returns the cached last known hovered video if still connected to DOM.
 */
export function getLastKnownHoveredVideo(): HTMLVideoElement | null {
  if (lastKnownHoveredVideo && lastKnownHoveredVideo.isConnected) {
    return lastKnownHoveredVideo
  }
  return null
}

export interface FindBestActiveVideoOptions {
  requireSeekable?: boolean
}

function isSeekableVideo(video: HTMLVideoElement): boolean {
  return (
    Number.isFinite(video.duration) &&
    video.duration > 0 &&
    video.readyState >= 1
  )
}

function getVisibleViewportArea(video: HTMLVideoElement): number {
  const rect = video.getBoundingClientRect()
  const visibleWidth = Math.max(
    0,
    Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
  )
  const visibleHeight = Math.max(
    0,
    Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
  )
  return visibleWidth * visibleHeight
}

function isEligibleActiveVideo(
  video: HTMLVideoElement,
  requireSeekable: boolean
): boolean {
  if (!video.isConnected) return false
  if (!isVisibleAndValidSize(video, 0, 0)) return false
  if (requireSeekable && !isSeekableVideo(video)) return false
  return true
}

function collectShadowOnlyVideos(root: Document | ShadowRoot): HTMLVideoElement[] {
  const videos: HTMLVideoElement[] = []
  const allElements = root.querySelectorAll("*")
  for (const el of Array.from(allElements)) {
    if (el.shadowRoot) {
      videos.push(...Array.from(el.shadowRoot.querySelectorAll("video")))
      videos.push(...collectShadowOnlyVideos(el.shadowRoot))
    }
  }
  return videos
}

function pickBestCandidate(
  videos: Iterable<HTMLVideoElement>,
  requireSeekable: boolean
): HTMLVideoElement | null {
  const eligible = Array.from(videos).filter((v) =>
    isEligibleActiveVideo(v, requireSeekable)
  )
  if (eligible.length === 0) return null
  if (eligible.length === 1) return eligible[0]

  const playing = eligible.filter((v) => !v.paused && !v.ended)
  const pool = playing.length > 0 ? playing : eligible
  pool.sort((a, b) => getVisibleViewportArea(b) - getVisibleViewportArea(a))
  return pool[0]
}

/**
 * Finds the best active target video on the page for keyboard shortcuts.
 * Priority: fullscreen video -> focused video -> active/last hovered video -> largest playing visible video -> largest visible video.
 */
export function findBestActiveVideo(
  options: FindBestActiveVideoOptions = {}
): HTMLVideoElement | null {
  const requireSeekable = Boolean(options.requireSeekable)

  // 1. Fullscreen element video
  const fullscreenEl = document.fullscreenElement
  if (fullscreenEl) {
    if (fullscreenEl.tagName.toLowerCase() === "video") {
      const v = fullscreenEl as HTMLVideoElement
      if (isEligibleActiveVideo(v, requireSeekable)) return v
    } else {
      const fsVideo = pickBestCandidate(
        fullscreenEl.querySelectorAll("video"),
        requireSeekable
      )
      if (fsVideo) return fsVideo
    }
  }

  // 2. Focused video or player container
  let pausedFocusedFallback: HTMLVideoElement | null = null
  let activeEl: Element | null = document.activeElement
  while (activeEl && activeEl.shadowRoot?.activeElement) {
    activeEl = activeEl.shadowRoot.activeElement
  }
  if (activeEl) {
    if (activeEl.tagName.toLowerCase() === "video") {
      const v = activeEl as HTMLVideoElement
      if (isEligibleActiveVideo(v, requireSeekable)) {
        if (!v.paused && !v.ended) return v
        pausedFocusedFallback = v
      }
    } else {
      const container = (activeEl as HTMLElement).closest?.(
        PLAYER_CONTAINER_SELECTORS
      )
      if (container) {
        const focusedVideo = pickBestCandidate(
          container.querySelectorAll("video"),
          requireSeekable
        )
        if (focusedVideo) {
          if (!focusedVideo.paused && !focusedVideo.ended) return focusedVideo
          pausedFocusedFallback = focusedVideo
        }
      }
    }
  }

  // 3. Last known hovered video if it is still actively playing
  const hovered = getLastKnownHoveredVideo()
  const isHoveredEligible =
    hovered !== null && isEligibleActiveVideo(hovered, requireSeekable)
  if (isHoveredEligible && !hovered.paused && !hovered.ended) {
    return hovered
  }

  // 4 & 5. Fast light-DOM pass first; only traverse all DOM nodes for ShadowRoots if needed
  const lightCandidates = Array.from(document.getElementsByTagName("video")).filter(
    (v) => isEligibleActiveVideo(v, requireSeekable)
  )
  const candidates =
    lightCandidates.length > 0
      ? lightCandidates
      : collectShadowOnlyVideos(document).filter((v) =>
          isEligibleActiveVideo(v, requireSeekable)
        )
  if (candidates.length === 0) return null

  const playing = candidates.filter((v) => !v.paused && !v.ended)
  if (playing.length > 0) {
    playing.sort((a, b) => getVisibleViewportArea(b) - getVisibleViewportArea(a))
    return playing[0]
  }

  // No playing videos: prefer paused focused video, then last hovered, else largest visible
  if (pausedFocusedFallback) {
    return pausedFocusedFallback
  }
  if (isHoveredEligible) {
    return hovered
  }

  candidates.sort(
    (a, b) => getVisibleViewportArea(b) - getVisibleViewportArea(a)
  )
  return candidates[0]
}
