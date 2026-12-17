/**
 * Video Wheel Control - Keyboard Shortcuts Controller
 * Handles Hold-to-Boost ('X') and Number Keys Seek ('0'-'9' -> 0%-90%).
 */

import { t } from "~core/i18n"
import {
  DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
  type VideoWheelControlConfig
} from "~core/types"
import { findBestActiveVideo } from "~core/videoDetector"
import { formatTime, showOsd } from "./osd"

const EDITABLE_ROLES = new Set(["textbox", "searchbox", "combobox"])

let isKeyboardActive = false
let currentConfig: VideoWheelControlConfig = {
  ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG
}

// State for Hold-to-Boost
let originalPlaybackRate: number | null = null
let boostedVideo: HTMLVideoElement | null = null
let isBoostKeyDown = false

function isEditableElement(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false
  if (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    el.isContentEditable
  ) {
    return true
  }
  const role = el.getAttribute("role")
  return role !== null && EDITABLE_ROLES.has(role)
}

/**
 * Checks if the keyboard event originates from an editable input or IME composition,
 * including targets inside Shadow DOM.
 */
function isEditableEventTarget(event: KeyboardEvent): boolean {
  if (event.isComposing) return true

  if (typeof event.composedPath === "function") {
    for (const node of event.composedPath()) {
      if (node instanceof Element && isEditableElement(node)) {
        return true
      }
    }
  }

  let activeEl: Element | null = document.activeElement
  while (activeEl) {
    if (isEditableElement(activeEl)) return true
    activeEl = activeEl.shadowRoot?.activeElement ?? null
  }

  return isEditableElement(event.target as Element | null)
}

/**
 * Parses a plain 0-9 key press without any modifier keys.
 */
function parseSeekDigit(event: KeyboardEvent): number | null {
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) {
    return null
  }
  if (!/^[0-9]$/.test(event.key)) {
    return null
  }
  return Number(event.key)
}

function handleNumberSeek(event: KeyboardEvent): boolean {
  if (!(currentConfig.enableNumberSeek ?? true)) return false
  if (event.repeat || isEditableEventTarget(event)) return false

  const digit = parseSeekDigit(event)
  if (digit === null) return false

  const video = findBestActiveVideo({ requireSeekable: true })
  if (!video) return false

  const fraction = digit / 10
  const targetTime = video.duration * fraction
  video.currentTime = targetTime

  showOsd(
    video,
    "seek",
    `${digit * 10}% (${formatTime(targetTime)} / ${formatTime(video.duration)})`,
    currentConfig,
    fraction
  )

  event.preventDefault()
  event.stopPropagation()
  event.stopImmediatePropagation()
  return true
}

function handleHoldToBoostKeyDown(event: KeyboardEvent): void {
  if (!currentConfig.enableHoldToBoost || isBoostKeyDown) return
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
  if (event.key.toLowerCase() !== "x") return
  if (isEditableEventTarget(event)) return

  const video = findBestActiveVideo()
  if (!video) return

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

function onKeyDown(event: KeyboardEvent): void {
  if (!isKeyboardActive) return
  if (handleNumberSeek(event)) return
  handleHoldToBoostKeyDown(event)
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

function onKeyUp(event: KeyboardEvent): void {
  if (!isKeyboardActive || !isBoostKeyDown) return
  if (event.key.toLowerCase() !== "x") return
  restoreBoost()
}

export function updateKeyboardControlConfig(
  config: VideoWheelControlConfig
): void {
  currentConfig = { ...DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG, ...config }
}

export function activateKeyboardControl(config: VideoWheelControlConfig): void {
  updateKeyboardControlConfig(config)
  if (isKeyboardActive || typeof window === "undefined") return
  isKeyboardActive = true

  window.addEventListener("keydown", onKeyDown, { capture: true })
  window.addEventListener("keyup", onKeyUp)
  window.addEventListener("blur", restoreBoost)
}

export function deactivateKeyboardControl(): void {
  if (!isKeyboardActive || typeof window === "undefined") return
  isKeyboardActive = false

  window.removeEventListener("keydown", onKeyDown, { capture: true })
  window.removeEventListener("keyup", onKeyUp)
  window.removeEventListener("blur", restoreBoost)

  if (isBoostKeyDown && boostedVideo && originalPlaybackRate !== null) {
    boostedVideo.playbackRate = originalPlaybackRate
  }
  isBoostKeyDown = false
  boostedVideo = null
  originalPlaybackRate = null
}
