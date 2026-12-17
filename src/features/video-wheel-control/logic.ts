import { VIDEO_WHEEL_CONSTANTS } from "~core/constants"
import { t } from "~core/i18n"
import {
  DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
  type VideoWheelControlConfig,
  type VideoWheelModifier
} from "~core/types"
import {
  clearLastKnownHoveredVideo,
  findVideoAtCoordinates,
  getLastKnownHoveredVideo
} from "~core/videoDetector"
import {
  registerWheelSubscriber,
  unregisterWheelSubscriber
} from "~core/wheelDispatcher"
import { captureBestActiveVideoFrame, captureVideoFrame } from "./frameCapture"
import { destroyOsd, formatTime, showOsd } from "./osd"

let isActive = false
let currentConfig: VideoWheelControlConfig = {
  ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG
}

/**
 * Checks if the configured modifier key is pressed.
 */
function isModifierActive(
  modifier: VideoWheelModifier,
  event: WheelEvent | MouseEvent
): boolean {
  switch (modifier) {
    case "ctrl+shift":
      return event.ctrlKey && event.shiftKey && !event.altKey
    case "ctrl+alt":
      return event.ctrlKey && event.altKey && !event.shiftKey
    case "alt+shift":
      return event.altKey && event.shiftKey && !event.ctrlKey
    case "alt":
      return event.altKey && !event.ctrlKey && !event.shiftKey
    case "ctrl":
      return event.ctrlKey && !event.shiftKey && !event.altKey
    case "shift":
      return event.shiftKey && !event.ctrlKey && !event.altKey
    default:
      return false
  }
}

/**
 * Finds the target HTMLVideoElement under the cursor via shared multi-layer detector.
 */
function findVideoUnderCursor(
  event: WheelEvent | MouseEvent
): HTMLVideoElement | null {
  return findVideoAtCoordinates({
    clientX: event.clientX,
    clientY: event.clientY,
    target: event.target
  })
}

// State for Hold-to-Boost
let originalPlaybackRate: number | null = null
let boostedVideo: HTMLVideoElement | null = null
let isBoostKeyDown = false

/**
 * Finds the best active or largest visible video on the page and captures a PNG frame to clipboard.
 * Exposed for Quick Hub and other content-script launchers.
 */
export async function captureActiveVideoFrame(): Promise<boolean> {
  return captureBestActiveVideoFrame(currentConfig)
}

/**
 * Wheel Decision Handler registered into WheelDispatcher at priority 100.
 */
function onWheelDecision(event: WheelEvent): boolean {
  if (!isActive) return false

  const video = findVideoUnderCursor(event)
  if (!video) return false

  const isSeekMatch =
    currentConfig.enableSeek &&
    isModifierActive(currentConfig.seekModifier, event)
  const isSpeedMatch =
    currentConfig.enableSpeed &&
    isModifierActive(currentConfig.speedModifier, event)
  const isVolumeMatch =
    currentConfig.enableVolume &&
    isModifierActive(currentConfig.volumeModifier, event)

  // 1. Seek / Frame-by-Frame Control
  if (isSeekMatch) {
    let delta = event.deltaY < 0 ? 1 : -1
    if (currentConfig.invertSeekScroll) delta = -delta

    if (video.paused && currentConfig.enableFrameStep) {
      const frameDelta = delta * VIDEO_WHEEL_CONSTANTS.FRAME_DURATION_APPROX
      const targetTime = Math.max(
        0,
        Math.min(video.duration || 99999, video.currentTime + frameDelta)
      )
      video.currentTime = targetTime
      const sign = delta > 0 ? "+1" : "-1"
      const progress = video.duration ? targetTime / video.duration : 0
      showOsd(
        video,
        "frame",
        t("features.videoWheelControl.logic.frameStep", {
          sign,
          time: formatTime(targetTime)
        }),
        currentConfig,
        progress
      )
      return true
    }

    const stepSeconds = currentConfig.seekStep || 5
    const seekDelta = delta * stepSeconds
    const targetTime = Math.max(
      0,
      Math.min(video.duration || 99999, video.currentTime + seekDelta)
    )
    video.currentTime = targetTime
    const progress = video.duration ? targetTime / video.duration : 0
    const sign = delta > 0 ? `+${stepSeconds}s` : `-${stepSeconds}s`
    const durationStr = video.duration ? formatTime(video.duration) : "--:--"
    showOsd(
      video,
      "seek",
      `${sign} (${formatTime(targetTime)} / ${durationStr})`,
      currentConfig,
      progress
    )
    return true
  }

  // 2. Playback Speed Control
  if (isSpeedMatch) {
    let delta = event.deltaY < 0 ? 1 : -1
    if (currentConfig.invertSpeedScroll) delta = -delta

    const currentSpeed = video.playbackRate || 1.0
    const nextSpeed = Math.max(
      VIDEO_WHEEL_CONSTANTS.MIN_SPEED,
      Math.min(
        VIDEO_WHEEL_CONSTANTS.MAX_SPEED,
        Number((currentSpeed + delta * currentConfig.speedStep).toFixed(2))
      )
    )

    video.playbackRate = nextSpeed
    const speedFraction =
      (nextSpeed - VIDEO_WHEEL_CONSTANTS.MIN_SPEED) /
      (VIDEO_WHEEL_CONSTANTS.MAX_SPEED - VIDEO_WHEEL_CONSTANTS.MIN_SPEED)
    showOsd(
      video,
      "speed",
      `${nextSpeed.toFixed(2)}x`,
      currentConfig,
      speedFraction
    )
    return true
  }

  // 3. Volume Control
  if (isVolumeMatch) {
    let delta = event.deltaY < 0 ? 1 : -1
    if (currentConfig.invertVolumeScroll) delta = -delta

    if (video.muted && delta > 0) {
      video.muted = false
    }

    const currentVol = video.muted ? 0 : video.volume
    const nextVol = Math.max(
      VIDEO_WHEEL_CONSTANTS.MIN_VOLUME,
      Math.min(
        VIDEO_WHEEL_CONSTANTS.MAX_VOLUME,
        Number((currentVol + delta * currentConfig.volumeStep).toFixed(2))
      )
    )

    video.volume = nextVol
    if (video.muted && nextVol > 0) {
      video.muted = false
    }

    const percent = Math.round(nextVol * 100)
    showOsd(video, "volume", `${percent}%`, currentConfig, nextVol)
    return true
  }

  return false
}

function resolveClickIntent(event: MouseEvent): {
  wantsMute: boolean
  wantsFullscreen: boolean
  wantsScreenshot: boolean
} {
  const isVolumeModifier =
    currentConfig.enableVolume &&
    isModifierActive(currentConfig.volumeModifier, event)
  const isSpeedModifier =
    currentConfig.enableSpeed &&
    isModifierActive(currentConfig.speedModifier, event)

  return {
    wantsMute: Boolean(currentConfig.clickToMute && isVolumeModifier),
    wantsFullscreen: Boolean(
      currentConfig.clickToFullscreen && isSpeedModifier
    ),
    wantsScreenshot: Boolean(
      currentConfig.enableScreenshot && event.shiftKey && event.altKey
    )
  }
}

/**
 * Handles left-click (button 0) on videos:
 * - Left Click + Volume Modifier: Toggle mute/unmute
 * - Left Click + Speed Modifier: Toggle fullscreen
 * - Shift + Alt + Click: Capture video frame
 */
function handleLeftClick(event: MouseEvent): void {
  if (!isActive || event.button !== 0) {
    return
  }

  const { wantsMute, wantsFullscreen, wantsScreenshot } =
    resolveClickIntent(event)
  if (!wantsMute && !wantsFullscreen && !wantsScreenshot) {
    return
  }

  const video = findVideoUnderCursor(event)
  if (!video) return

  event.preventDefault()
  event.stopPropagation()
  event.stopImmediatePropagation()

  if (wantsScreenshot) {
    captureVideoFrame(video, currentConfig)
    return
  }

  if (wantsFullscreen) {
    if (!document.fullscreenElement) {
      const container =
        video.closest(
          ".html5-video-player, .video-player, [data-player], .player-container, video-player"
        ) || video
      if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => {
          video?.requestFullscreen().catch(() => {})
        })
      } else if (video.requestFullscreen) {
        video.requestFullscreen().catch(() => {})
      }
      showOsd(
        video,
        "fullscreen",
        t("features.videoWheelControl.logic.fullscreen"),
        currentConfig,
        1
      )
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {})
      }
      showOsd(
        video,
        "fullscreen",
        t("features.videoWheelControl.logic.exitFullscreen"),
        currentConfig,
        0
      )
    }
    return
  }

  if (wantsMute) {
    video.muted = !video.muted
    if (video.muted) {
      showOsd(
        video,
        "mute",
        t("features.videoWheelControl.logic.muted"),
        currentConfig,
        0
      )
    } else {
      const percent = Math.round(video.volume * 100)
      showOsd(video, "volume", `${percent}%`, currentConfig, video.volume)
    }
  }
}

function onMouseDown(event: MouseEvent): void {
  if (event.button === 0) {
    handleLeftClick(event)
  }
}

function onClick(event: MouseEvent): void {
  if (event.button === 0) {
    const { wantsMute, wantsFullscreen, wantsScreenshot } =
      resolveClickIntent(event)
    if (
      (wantsMute || wantsFullscreen || wantsScreenshot) &&
      findVideoUnderCursor(event) !== null
    ) {
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
    }
  }
}

function restoreBoost(): void {
  if (!isBoostKeyDown) return
  isBoostKeyDown = false
  if (boostedVideo && document.contains(boostedVideo)) {
    const restoreRate = originalPlaybackRate || 1.0
    boostedVideo.playbackRate = restoreRate
    showOsd(
      boostedVideo,
      "speed",
      `${restoreRate}x`,
      currentConfig,
      restoreRate / 4.0
    )
  }
  boostedVideo = null
  originalPlaybackRate = null
}

function onKeyDown(event: KeyboardEvent): void {
  if (!isActive || !currentConfig.enableHoldToBoost || isBoostKeyDown) return
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
  if (event.key.toLowerCase() !== "x") return

  const target = event.target as HTMLElement | null
  if (
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  ) {
    return
  }

  const video = getLastKnownHoveredVideo() || document.querySelector("video")
  if (!video || !document.contains(video)) return

  isBoostKeyDown = true
  boostedVideo = video
  originalPlaybackRate = video.playbackRate || 1.0

  const boostRate = currentConfig.boostSpeed || 2.0
  video.playbackRate = boostRate
  showOsd(
    video,
    "boost",
    t("features.videoWheelControl.logic.boost", { rate: boostRate }),
    currentConfig,
    1
  )
}

function onKeyUp(event: KeyboardEvent): void {
  if (!isActive || !isBoostKeyDown) return
  if (event.key.toLowerCase() !== "x") return
  restoreBoost()
}

/**
 * Hot updates runtime config without listener reattachment.
 */
export function updateVideoWheelControlConfig(
  config?: Partial<VideoWheelControlConfig>
): void {
  if (!config) return
  currentConfig = { ...currentConfig, ...config }
}

/**
 * Activates Video Wheel Control feature.
 */
export function activate(config?: VideoWheelControlConfig): void {
  if (config) {
    updateVideoWheelControlConfig(config)
  }

  if (isActive || typeof window === "undefined") return
  isActive = true

  registerWheelSubscriber({
    id: "video-wheel-control",
    priority: 100,
    handler: onWheelDecision
  })

  window.addEventListener("mousedown", onMouseDown, { capture: true })
  window.addEventListener("click", onClick, { capture: true })
  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("keyup", onKeyUp)
  window.addEventListener("blur", restoreBoost)
}

/**
 * Deactivates Video Wheel Control and cleans up all DOM elements.
 */
export function deactivate(): void {
  if (!isActive || typeof window === "undefined") return
  isActive = false

  unregisterWheelSubscriber("video-wheel-control")
  window.removeEventListener("mousedown", onMouseDown, { capture: true })
  window.removeEventListener("click", onClick, { capture: true })
  window.removeEventListener("keydown", onKeyDown)
  window.removeEventListener("keyup", onKeyUp)
  window.removeEventListener("blur", restoreBoost)

  if (isBoostKeyDown && boostedVideo && originalPlaybackRate !== null) {
    boostedVideo.playbackRate = originalPlaybackRate
  }
  isBoostKeyDown = false
  boostedVideo = null
  originalPlaybackRate = null

  destroyOsd()
  clearLastKnownHoveredVideo()
}
