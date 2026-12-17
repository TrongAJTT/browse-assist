/**
 * Universal Picture-in-Picture - Content Script Logic
 * Handles finding playing videos, requesting PiP, stripping anti-PiP locks,
 * and dispatching status updates to the background service worker.
 */

import { t } from "~core/i18n"
import { MESSAGE_TYPES, sendToBackground } from "~core/messaging"
import { removeContentToast, showContentToast } from "~core/toast"
import {
  DEFAULT_PICTURE_IN_PICTURE_CONFIG,
  type PictureInPictureConfig
} from "~core/types"
import {
  clearLastKnownHoveredVideo,
  findBestActiveVideo
} from "~core/videoDetector"
import {
  createPiPHoverButtonController,
  PIP_ICON_SVG
} from "./hoverButton"

let isActive = false
let currentConfig: PictureInPictureConfig = {
  ...DEFAULT_PICTURE_IN_PICTURE_CONFIG
}

function showToast(message: string, isError = false, detail?: string): void {
  if (!currentConfig.showToast) return

  showContentToast({
    message,
    detail,
    type: isError ? "error" : "info",
    iconSvg: isError ? undefined : PIP_ICON_SVG,
    position: "bottom-right",
    duration: isError ? 2200 : 1600
  })
}

function prepareVideoForPiP(video: HTMLVideoElement): void {
  if (video.hasAttribute("disablepictureinpicture")) {
    video.removeAttribute("disablepictureinpicture")
  }
  video.disablePictureInPicture = false
}

async function toggleSpecificVideoPiP(video: HTMLVideoElement): Promise<void> {
  try {
    prepareVideoForPiP(video)
    if (document.pictureInPictureElement === video) {
      await document.exitPictureInPicture()
      showToast(t("features.pictureInPicture.logic.exitedPip"))
    } else if (typeof video.requestPictureInPicture !== "function") {
      showToast(t("features.pictureInPicture.logic.notSupported"), true)
    } else {
      await video.requestPictureInPicture()
      showToast(t("features.pictureInPicture.logic.enteredPip"))
    }
  } catch (err) {
    console.error("[Browse Assist] Failed to toggle PiP:", err)
    showToast(t("features.pictureInPicture.logic.cannotEnter"), true)
  }
}

const hoverButtonController = createPiPHoverButtonController({
  isActive: () => isActive,
  getConfig: () => currentConfig,
  onPlacementChange: (placement) => {
    currentConfig = { ...currentConfig, placement }
  },
  onVideoClick: toggleSpecificVideoPiP
})

/**
 * Resolves the best candidate HTMLVideoElement using the shared videoDetector,
 * with a light-DOM fallback when no video is currently inside the viewport.
 */
function findBestCandidateVideo(): HTMLVideoElement | null {
  return findBestActiveVideo() ?? document.querySelector("video")
}

/**
 * Toggles Picture-in-Picture on the best video element.
 */
export async function togglePictureInPicture(): Promise<void> {
  if (!isActive) return

  if (document.pictureInPictureElement) {
    try {
      await document.exitPictureInPicture()
      showToast(t("features.pictureInPicture.logic.exitedPip"))
    } catch (err) {
      console.error("[Browse Assist] Failed to exit PiP:", err)
    }
    return
  }

  const video = findBestCandidateVideo()
  if (!video) {
    showToast(t("features.pictureInPicture.logic.noVideoFound"), true)
    return
  }

  await toggleSpecificVideoPiP(video)
}

function notifyPiPStatus(isPip: boolean): void {
  sendToBackground(MESSAGE_TYPES.PIP_STATUS_CHANGED, {
    isPip,
    title: document.title || window.location.hostname
  }).catch(() => {})
}

function onEnterPiP(): void {
  notifyPiPStatus(true)
  hoverButtonController.hideNow()
}

function onLeavePiP(event: Event): void {
  notifyPiPStatus(false)
  if (
    currentConfig.autoPauseOnExit &&
    event.target instanceof HTMLVideoElement &&
    !event.target.paused
  ) {
    event.target.pause()
  }
}

function onRuntimeMessage(
  message: { action?: string; type?: string },
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): boolean | void {
  const msgType = message?.type || message?.action

  if (msgType === MESSAGE_TYPES.TOGGLE_PICTURE_IN_PICTURE) {
    togglePictureInPicture()
    sendResponse({ ok: true })
    return true
  }
  if (msgType === MESSAGE_TYPES.EXIT_PICTURE_IN_PICTURE) {
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {})
    }
    sendResponse({ ok: true })
    return true
  }
}

/**
 * Updates runtime Picture-in-Picture config.
 */
export function updatePictureInPictureConfig(
  config?: Partial<PictureInPictureConfig>
): void {
  if (!config) return
  currentConfig = { ...currentConfig, ...config }
  hoverButtonController.syncForConfigChange()
}

/**
 * Activates Picture-in-Picture listeners and handlers.
 */
export function activate(config?: PictureInPictureConfig): void {
  if (config) {
    updatePictureInPictureConfig(config)
  }

  if (isActive || typeof window === "undefined") return
  isActive = true

  document.addEventListener("enterpictureinpicture", onEnterPiP, true)
  document.addEventListener("leavepictureinpicture", onLeavePiP, true)
  hoverButtonController.syncPointerListener()
  chrome.runtime.onMessage.addListener(onRuntimeMessage)
}

/**
 * Deactivates Picture-in-Picture listeners, exits PiP immediately if active, and cleans up state.
 */
export function deactivate(): void {
  if (!isActive && !document.pictureInPictureElement) return
  isActive = false

  if (document.pictureInPictureElement) {
    document.exitPictureInPicture().catch(() => {})
    notifyPiPStatus(false)
  }

  document.removeEventListener("enterpictureinpicture", onEnterPiP, true)
  document.removeEventListener("leavepictureinpicture", onLeavePiP, true)
  chrome.runtime.onMessage.removeListener(onRuntimeMessage)

  hoverButtonController.destroy()
  clearLastKnownHoveredVideo()
  removeContentToast()
}
