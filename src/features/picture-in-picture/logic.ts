/**
 * Universal Picture-in-Picture - Content Script Logic
 * Handles finding playing videos, requesting PiP, stripping anti-PiP locks,
 * and dispatching status updates to the background service worker.
 */

import {
  bindFabRightClick,
  dismissFabOnTab,
  FAB_MENU_ICONS,
  isFabDismissedOnTab
} from "~core/fab"
import { t } from "~core/i18n"
import { MESSAGE_TYPES, sendToBackground } from "~core/messaging"
import { openExtensionPopup } from "~core/popupHelper"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { updateStoredSettings } from "~core/storage"
import { removeContentToast, showContentToast } from "~core/toast"
import {
  DEFAULT_PICTURE_IN_PICTURE_CONFIG,
  normalizeEdgePlacement,
  type PictureInPictureConfig
} from "~core/types"
import {
  clearLastKnownHoveredVideo,
  findBestActiveVideo,
  findVideoAtCoordinates
} from "~core/videoDetector"

let isActive = false
let currentConfig: PictureInPictureConfig = {
  ...DEFAULT_PICTURE_IN_PICTURE_CONFIG
}

const PIP_ICON_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><rect width="8" height="5" x="12" y="10" rx="1"/><path d="m2 17 20 0"/></svg>`
const PIP_BUTTON_ID = "__browse_assist_pip_hover_btn__"

const POINTER_MOVE_THROTTLE_MS = 64

// Hover PiP Button state
let hoverButtonHost: HTMLDivElement | null = null
let hoverButtonElement: HTMLButtonElement | null = null
let hoveredVideoElement: HTMLVideoElement | null = null
let hoverHideTimeout: ReturnType<typeof setTimeout> | null = null
let pointerMoveRafId: number | null = null
let lastPointerMoveCheckTime = 0
let pendingPointerMove: {
  clientX: number
  clientY: number
  target: EventTarget | null
} | null = null
let isPointerOverHoverButton = false
let isFabInteractionLocked = false

/**
 * Creates and mounts the floating PiP button element into an isolated Shadow DOM host.
 */
function ensureHoverButton(): HTMLButtonElement {
  if (
    hoverButtonHost &&
    document.documentElement.contains(hoverButtonHost) &&
    hoverButtonElement
  ) {
    return hoverButtonElement
  }

  if (hoverButtonHost && hoverButtonHost.parentNode) {
    hoverButtonHost.parentNode.removeChild(hoverButtonHost)
  }

  const { host, shadow } = createShadowHost(
    "browse-assist-pip-hover-host",
    OVERLAY_Z_INDEX.fab
  )
  hoverButtonHost = host

  const btn = document.createElement("button")
  btn.id = PIP_BUTTON_ID
  btn.setAttribute("data-browse-assist-internal", "true")
  btn.type = "button"
  btn.title = t("features.pictureInPicture.logic.watchInPip")
  btn.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    z-index: ${OVERLAY_Z_INDEX.fab};
    display: none;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: var(--ba-radius-pill);
    background: var(--ba-surface-glass-soft);
    backdrop-filter: var(--ba-blur-md);
    -webkit-backdrop-filter: var(--ba-blur-md);
    border: 1px solid var(--ba-border);
    box-shadow: var(--ba-shadow-sm);
    color: var(--ba-text-primary);
    font-family: var(--ba-font-sans);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    user-select: none;
    pointer-events: auto;
    opacity: 0;
    transform: scale(0.92);
    transition: opacity 0.15s ease-out, transform 0.15s ease-out, background var(--ba-duration-fast) ease, border-color var(--ba-duration-fast) ease;
  `

  btn.innerHTML = `
    <span style="display:flex;align-items:center;color:var(--ba-accent-soft);">${PIP_ICON_SVG}</span>
    <span style="letter-spacing:0.02em;">PiP</span>
  `

  btn.addEventListener("mouseenter", () => {
    isPointerOverHoverButton = true
    btn.style.opacity = "1"
    btn.style.background = "var(--ba-accent-hover)"
    btn.style.borderColor = "var(--ba-accent-border)"
    btn.style.transform = "scale(1.05)"
    if (hoverHideTimeout) {
      clearTimeout(hoverHideTimeout)
      hoverHideTimeout = null
    }
  })

  btn.addEventListener("mouseleave", () => {
    isPointerOverHoverButton = false
    if (isFabInteractionLocked) return
    const idleOpacity = String(currentConfig.hoverButtonOpacity ?? 1)
    btn.style.opacity = idleOpacity
    btn.style.background = "var(--ba-surface-glass-soft)"
    btn.style.borderColor = "var(--ba-border)"
    btn.style.transform = "scale(1)"
    hideHoverButtonNow()
  })

  let lockedVideoForInteraction: HTMLVideoElement | null = null

  bindFabRightClick(btn, {
    allowedEdges: ["left", "right", "top", "bottom"],
    getInitialPlacement: () =>
      normalizeEdgePlacement(
        currentConfig.placement ?? currentConfig.buttonPosition,
        DEFAULT_PICTURE_IN_PICTURE_CONFIG.placement
      ),
    getBounds: () => {
      const targetVideo = lockedVideoForInteraction ?? hoveredVideoElement
      if (!targetVideo) return null
      const r = targetVideo.getBoundingClientRect()
      return {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height
      }
    },
    onInteractionStart: () => {
      lockedVideoForInteraction = hoveredVideoElement
      isFabInteractionLocked = true
      if (hoverHideTimeout) {
        clearTimeout(hoverHideTimeout)
        hoverHideTimeout = null
      }
      btn.style.opacity = "1"
      btn.style.transform = "scale(1)"
    },
    onPreview: (placement) => {
      currentConfig = { ...currentConfig, placement }
      const targetVideo = lockedVideoForInteraction ?? hoveredVideoElement
      if (targetVideo) {
        showHoverButtonForVideo(targetVideo)
      }
    },
    onCommit: async (placement) => {
      currentConfig = { ...currentConfig, placement }
      const targetVideo = lockedVideoForInteraction ?? hoveredVideoElement
      if (targetVideo) {
        showHoverButtonForVideo(targetVideo)
      }
      await updateStoredSettings((cur) => ({
        ...cur,
        pictureInPictureConfig: {
          ...cur.pictureInPictureConfig,
          placement
        }
      }))
    },
    onInteractionEnd: () => {
      isFabInteractionLocked = false
      lockedVideoForInteraction = null
    },
    getMenuItems: ({ startMove }) => [
      {
        id: "move",
        label: t("content.fabMenu.movePosition"),
        iconSvg: FAB_MENU_ICONS.move,
        onSelect: startMove
      },
      {
        id: "settings",
        label: t("content.fabMenu.openSettings"),
        iconSvg: FAB_MENU_ICONS.settings,
        onSelect: () => {
          void openExtensionPopup("picture-in-picture-settings")
        }
      },
      {
        id: "hide-tab",
        label: t("content.fabMenu.hideOnTab"),
        iconSvg: FAB_MENU_ICONS.eyeOff,
        onSelect: () => {
          isFabInteractionLocked = false
          lockedVideoForInteraction = null
          dismissFabOnTab("pipHover")
          hideHoverButtonNow()
          showContentToast({
            message: t("content.fabMenu.hiddenOnTab", {
              feature: t("features.pictureInPicture.title")
            }),
            type: "info",
            duration: 1800
          })
        }
      },
      {
        id: "disable-hover",
        label: t("content.fabMenu.disablePipHoverButton"),
        iconSvg: FAB_MENU_ICONS.power,
        danger: true,
        dividerBefore: true,
        onSelect: () => {
          isFabInteractionLocked = false
          lockedVideoForInteraction = null
          hideHoverButtonNow()
          void updateStoredSettings((cur) => ({
            ...cur,
            pictureInPictureConfig: {
              ...cur.pictureInPictureConfig,
              hoverButton: false
            }
          }))
        }
      }
    ]
  })

  btn.addEventListener("click", async (e) => {
    e.preventDefault()
    e.stopPropagation()
    e.stopImmediatePropagation()

    if (hoveredVideoElement) {
      try {
        prepareVideoForPiP(hoveredVideoElement)
        if (document.pictureInPictureElement === hoveredVideoElement) {
          await document.exitPictureInPicture()
          showToast(t("features.pictureInPicture.logic.exitedPip"))
        } else if (typeof hoveredVideoElement.requestPictureInPicture !== "function") {
          showToast(t("features.pictureInPicture.logic.notSupported"), true)
        } else {
          await hoveredVideoElement.requestPictureInPicture()
          showToast(t("features.pictureInPicture.logic.enteredPip"))
        }
      } catch (err) {
        console.error("[Browse Assist] Failed to toggle PiP on hover:", err)
        showToast(t("features.pictureInPicture.logic.cannotEnter"), true)
      }
    }
    hideHoverButtonNow()
  })

  shadow.appendChild(btn)
  hoverButtonElement = btn
  return btn
}

/**
 * Positions and shows the floating PiP hover button inside the video corner.
 */
function showHoverButtonForVideo(video: HTMLVideoElement): void {
  if (!currentConfig.hoverButton || !isActive || isFabDismissedOnTab("pipHover")) {
    return
  }

  // Do not show button if this video is already in PiP
  if (document.pictureInPictureElement === video) {
    hideHoverButtonNow()
    return
  }

  const rect = video.getBoundingClientRect()
  // Threshold: video must have basic visible dimensions on screen
  if (rect.width < 120 || rect.height < 80) {
    hideHoverButtonNow()
    return
  }

  if (rect.bottom < 30 || rect.top > window.innerHeight - 30) {
    hideHoverButtonNow()
    return
  }

  const btn = ensureHoverButton()
  hoveredVideoElement = video

  // Position inside the video bounding rect
  const buttonWidth = 62
  const buttonHeight = 26
  const marginX = 14
  const marginY = 14

  const placement = normalizeEdgePlacement(
    currentConfig.placement ?? currentConfig.buttonPosition,
    DEFAULT_PICTURE_IN_PICTURE_CONFIG.placement
  )
  const offset = Math.max(0, Math.min(100, placement.offsetPercent))

  let targetX: number
  let targetY: number

  const availableW = Math.max(0, rect.width - buttonWidth - 2 * marginX)
  const availableH = Math.max(0, rect.height - buttonHeight - 2 * marginY)

  switch (placement.edge) {
    case "top":
      targetX = rect.left + marginX + (availableW * offset) / 100
      targetY = rect.top + marginY
      break
    case "bottom":
      targetX = rect.left + marginX + (availableW * offset) / 100
      targetY = rect.bottom - buttonHeight - marginY
      break
    case "left":
      targetX = rect.left + marginX
      targetY = rect.top + marginY + (availableH * offset) / 100
      break
    case "right":
    default:
      targetX = rect.right - buttonWidth - marginX
      targetY = rect.top + marginY + (availableH * offset) / 100
      break
  }

  // Ensure button remains safely clamped within visible video bounds and viewport
  const minX = Math.max(8, rect.left + 4)
  const maxX = Math.min(window.innerWidth - buttonWidth - 8, rect.right - buttonWidth - 4)
  const minY = Math.max(8, rect.top + 4)
  const maxY = Math.min(window.innerHeight - buttonHeight - 8, rect.bottom - buttonHeight - 4)

  targetX = Math.max(minX, Math.min(maxX, targetX))
  targetY = Math.max(minY, Math.min(maxY, targetY))

  btn.style.top = `${targetY}px`
  btn.style.left = `${targetX}px`
  btn.style.display = "flex"

  // Trigger smooth instant reveal
  requestAnimationFrame(() => {
    const idleOpacity = String(currentConfig.hoverButtonOpacity ?? 1)
    btn.style.opacity = isPointerOverHoverButton ? "1" : idleOpacity
    btn.style.transform = "scale(1)"
  })

  // Auto-hide after 2.5s of no pointer motion
  if (hoverHideTimeout) clearTimeout(hoverHideTimeout)
  hoverHideTimeout = setTimeout(() => {
    if (!isPointerOverHoverButton && !isFabInteractionLocked) {
      btn.style.opacity = "0"
      btn.style.transform = "scale(0.92)"
    }
  }, 2500)
}

function hideHoverButtonNow(): void {
  if (!hoverButtonElement) return
  hoverButtonElement.style.opacity = "0"
  hoverButtonElement.style.transform = "scale(0.92)"
  setTimeout(() => {
    if (hoverButtonElement && hoverButtonElement.style.opacity === "0") {
      hoverButtonElement.style.display = "none"
    }
  }, 120)
  hoveredVideoElement = null
}

function cancelScheduledPointerCheck(): void {
  if (pointerMoveRafId !== null) {
    cancelAnimationFrame(pointerMoveRafId)
    pointerMoveRafId = null
  }
  pendingPointerMove = null
}

function processHoverDetection(
  clientX: number,
  clientY: number,
  target: EventTarget | null
): void {
  if (
    !isActive ||
    !currentConfig.hoverButton ||
    isFabDismissedOnTab("pipHover") ||
    isFabInteractionLocked ||
    isPointerOverHoverButton
  ) {
    return
  }

  lastPointerMoveCheckTime = performance.now()
  const video = findVideoAtCoordinates({
    clientX,
    clientY,
    target,
    minWidth: 120,
    minHeight: 80
  })

  if (video) {
    showHoverButtonForVideo(video)
  } else if (hoverButtonElement && hoverButtonElement.style.display !== "none") {
    hideHoverButtonNow()
  }
}

/**
 * Window pointermove listener to detect cursor entering video zones.
 * Throttled via leading timestamp + trailing rAF to avoid running hit-tests on every pixel.
 */
function onWindowPointerMove(e: PointerEvent): void {
  if (
    !isActive ||
    !currentConfig.hoverButton ||
    isFabDismissedOnTab("pipHover") ||
    isFabInteractionLocked ||
    isPointerOverHoverButton
  ) {
    return
  }

  const now = performance.now()
  if (now - lastPointerMoveCheckTime >= POINTER_MOVE_THROTTLE_MS) {
    cancelScheduledPointerCheck()
    processHoverDetection(e.clientX, e.clientY, e.target)
    return
  }

  pendingPointerMove = {
    clientX: e.clientX,
    clientY: e.clientY,
    target: e.target
  }

  if (pointerMoveRafId === null) {
    pointerMoveRafId = requestAnimationFrame(() => {
      pointerMoveRafId = null
      const latest = pendingPointerMove
      pendingPointerMove = null
      if (latest) {
        processHoverDetection(latest.clientX, latest.clientY, latest.target)
      }
    })
  }
}

/**
 * Displays feedback toast when PiP is toggled using standardized toast system.
 */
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

/**
 * Resolves the best candidate HTMLVideoElement using the shared videoDetector,
 * with a light-DOM fallback when no video is currently inside the viewport.
 */
function findBestCandidateVideo(): HTMLVideoElement | null {
  return findBestActiveVideo() ?? document.querySelector("video")
}

/**
 * Strips anti-PiP barriers if a website intentionally tries to block picture-in-picture.
 */
function prepareVideoForPiP(video: HTMLVideoElement): void {
  if (video.hasAttribute("disablepictureinpicture")) {
    video.removeAttribute("disablepictureinpicture")
  }
  video.disablePictureInPicture = false
}

/**
 * Toggles Picture-in-Picture on the best video element.
 */
export async function togglePictureInPicture(): Promise<void> {
  if (!isActive) return

  // 1. If a video is already in PiP mode, exit it
  if (document.pictureInPictureElement) {
    try {
      await document.exitPictureInPicture()
      showToast(t("features.pictureInPicture.logic.exitedPip"))
    } catch (err) {
      console.error("[Browse Assist] Failed to exit PiP:", err)
    }
    return
  }

  // 2. Otherwise, find candidate video
  const video = findBestCandidateVideo()
  if (!video) {
    showToast(t("features.pictureInPicture.logic.noVideoFound"), true)
    return
  }

  if (typeof video.requestPictureInPicture !== "function") {
    showToast(t("features.pictureInPicture.logic.notSupported"), true)
    return
  }

  try {
    prepareVideoForPiP(video)
    await video.requestPictureInPicture()
    showToast(t("features.pictureInPicture.logic.enteredPip"))
  } catch (err) {
    console.error("[Browse Assist] Failed to request PiP:", err)
    showToast(t("features.pictureInPicture.logic.cannotEnter"), true)
  }
}

/**
 * Notifies background service worker about PiP state change.
 */
function notifyPiPStatus(isPip: boolean): void {
  sendToBackground(MESSAGE_TYPES.PIP_STATUS_CHANGED, {
    isPip,
    title: document.title || window.location.hostname
  }).catch(() => {})
}

/**
 * Global enterpictureinpicture event listener.
 */
function onEnterPiP(): void {
  notifyPiPStatus(true)
  hideHoverButtonNow()
}

let isPointerListenerAttached = false

function syncPointerListener(): void {
  if (typeof window === "undefined") return
  const shouldAttach = isActive && Boolean(currentConfig.hoverButton)
  if (shouldAttach && !isPointerListenerAttached) {
    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
      capture: true
    })
    isPointerListenerAttached = true
  } else if (!shouldAttach && isPointerListenerAttached) {
    window.removeEventListener("pointermove", onWindowPointerMove, {
      capture: true
    })
    isPointerListenerAttached = false
  }
}

/**
 * Global leavepictureinpicture event listener.
 */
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

/**
 * Message listener from background worker (triggered dynamically via chrome.commands).
 */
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
  syncPointerListener()

  if (!currentConfig.hoverButton) {
    cancelScheduledPointerCheck()
    hideHoverButtonNow()
  } else if (hoveredVideoElement) {
    showHoverButtonForVideo(hoveredVideoElement)
  }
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
  syncPointerListener()
  chrome.runtime.onMessage.addListener(onRuntimeMessage)
}

/**
 * Deactivates Picture-in-Picture listeners, exits PiP immediately if active, and cleans up state.
 */
export function deactivate(): void {
  if (!isActive && !document.pictureInPictureElement) return
  isActive = false

  // If a video is currently playing in PiP, immediately exit it upon feature deactivation
  if (document.pictureInPictureElement) {
    document.exitPictureInPicture().catch(() => {})
    notifyPiPStatus(false)
  }

  document.removeEventListener("enterpictureinpicture", onEnterPiP, true)
  document.removeEventListener("leavepictureinpicture", onLeavePiP, true)
  syncPointerListener()
  chrome.runtime.onMessage.removeListener(onRuntimeMessage)

  cancelScheduledPointerCheck()
  hideHoverButtonNow()
  if (hoverButtonHost && hoverButtonHost.parentNode) {
    hoverButtonHost.parentNode.removeChild(hoverButtonHost)
  }
  hoverButtonHost = null
  hoverButtonElement = null
  if (hoverHideTimeout) {
    clearTimeout(hoverHideTimeout)
    hoverHideTimeout = null
  }

  clearLastKnownHoveredVideo()
  removeContentToast()
}
