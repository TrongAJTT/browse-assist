/**
 * Universal Picture-in-Picture - Hover Button Controller
 * Manages the isolated Shadow DOM floating "PiP" button displayed over hovered videos,
 * FAB right-click positioning menu, and throttled pointer detection.
 */

import {
  bindFabRightClick,
  dismissFabOnTab,
  FAB_MENU_ICONS,
  isFabDismissedOnTab
} from "~core/fab"
import { t } from "~core/i18n"
import { openExtensionPopup } from "~core/popupHelper"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { updateStoredSettings } from "~core/storage"
import { showContentToast } from "~core/toast"
import {
  DEFAULT_PICTURE_IN_PICTURE_CONFIG,
  normalizeEdgePlacement,
  type EdgePlacement,
  type PictureInPictureConfig
} from "~core/types"
import { findVideoAtCoordinates } from "~core/videoDetector"

export const PIP_ICON_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><rect width="8" height="5" x="12" y="10" rx="1"/><path d="m2 17 20 0"/></svg>`
const PIP_BUTTON_ID = "__browse_assist_pip_hover_btn__"
const POINTER_MOVE_THROTTLE_MS = 64

export interface PiPHoverButtonControllerDeps {
  isActive: () => boolean
  getConfig: () => PictureInPictureConfig
  onPlacementChange: (placement: EdgePlacement) => void
  onVideoClick: (video: HTMLVideoElement) => Promise<void>
}

export interface PiPHoverButtonController {
  syncPointerListener: () => void
  syncForConfigChange: () => void
  hideNow: () => void
  destroy: () => void
}

export function createPiPHoverButtonController(
  deps: PiPHoverButtonControllerDeps
): PiPHoverButtonController {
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
  let isPointerListenerAttached = false

  function clearHoverHideTimeout(): void {
    if (hoverHideTimeout) {
      clearTimeout(hoverHideTimeout)
      hoverHideTimeout = null
    }
  }

  function cancelScheduledPointerCheck(): void {
    if (pointerMoveRafId !== null) {
      cancelAnimationFrame(pointerMoveRafId)
      pointerMoveRafId = null
    }
    pendingPointerMove = null
  }

  function hideNow(): void {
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

  function showForVideo(video: HTMLVideoElement): void {
    const config = deps.getConfig()
    if (!config.hoverButton || !deps.isActive() || isFabDismissedOnTab("pipHover")) {
      return
    }

    if (document.pictureInPictureElement === video) {
      hideNow()
      return
    }

    const rect = video.getBoundingClientRect()
    if (rect.width < 120 || rect.height < 80) {
      hideNow()
      return
    }

    if (rect.bottom < 30 || rect.top > window.innerHeight - 30) {
      hideNow()
      return
    }

    const btn = ensureHoverButton()
    hoveredVideoElement = video

    const buttonWidth = 62
    const buttonHeight = 26
    const marginX = 14
    const marginY = 14

    const placement = normalizeEdgePlacement(
      config.placement ?? config.buttonPosition,
      DEFAULT_PICTURE_IN_PICTURE_CONFIG.placement
    )
    const offset = Math.max(0, Math.min(100, placement.offsetPercent))

    const availableW = Math.max(0, rect.width - buttonWidth - 2 * marginX)
    const availableH = Math.max(0, rect.height - buttonHeight - 2 * marginY)

    let targetX: number
    let targetY: number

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

    const minX = Math.max(8, rect.left + 4)
    const maxX = Math.min(
      window.innerWidth - buttonWidth - 8,
      rect.right - buttonWidth - 4
    )
    const minY = Math.max(8, rect.top + 4)
    const maxY = Math.min(
      window.innerHeight - buttonHeight - 8,
      rect.bottom - buttonHeight - 4
    )

    targetX = Math.max(minX, Math.min(maxX, targetX))
    targetY = Math.max(minY, Math.min(maxY, targetY))

    btn.style.top = `${targetY}px`
    btn.style.left = `${targetX}px`
    btn.style.display = "flex"

    requestAnimationFrame(() => {
      const idleOpacity = String(deps.getConfig().hoverButtonOpacity ?? 1)
      btn.style.opacity = isPointerOverHoverButton ? "1" : idleOpacity
      btn.style.transform = "scale(1)"
    })

    clearHoverHideTimeout()
    hoverHideTimeout = setTimeout(() => {
      if (!isPointerOverHoverButton && !isFabInteractionLocked) {
        btn.style.opacity = "0"
        btn.style.transform = "scale(0.92)"
      }
    }, 2500)
  }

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
      clearHoverHideTimeout()
    })

    btn.addEventListener("mouseleave", () => {
      isPointerOverHoverButton = false
      if (isFabInteractionLocked) return
      const idleOpacity = String(deps.getConfig().hoverButtonOpacity ?? 1)
      btn.style.opacity = idleOpacity
      btn.style.background = "var(--ba-surface-glass-soft)"
      btn.style.borderColor = "var(--ba-border)"
      btn.style.transform = "scale(1)"
      hideNow()
    })

    let lockedVideoForInteraction: HTMLVideoElement | null = null

    bindFabRightClick(btn, {
      allowedEdges: ["left", "right", "top", "bottom"],
      getInitialPlacement: () => {
        const cfg = deps.getConfig()
        return normalizeEdgePlacement(
          cfg.placement ?? cfg.buttonPosition,
          DEFAULT_PICTURE_IN_PICTURE_CONFIG.placement
        )
      },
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
        clearHoverHideTimeout()
        btn.style.opacity = "1"
        btn.style.transform = "scale(1)"
      },
      onPreview: (placement) => {
        deps.onPlacementChange(placement)
        const targetVideo = lockedVideoForInteraction ?? hoveredVideoElement
        if (targetVideo) {
          showForVideo(targetVideo)
        }
      },
      onCommit: async (placement) => {
        deps.onPlacementChange(placement)
        const targetVideo = lockedVideoForInteraction ?? hoveredVideoElement
        if (targetVideo) {
          showForVideo(targetVideo)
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
            hideNow()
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
            hideNow()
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

      const targetVideo = hoveredVideoElement
      if (targetVideo) {
        await deps.onVideoClick(targetVideo)
      }
      hideNow()
    })

    shadow.appendChild(btn)
    hoverButtonElement = btn
    return btn
  }

  function processHoverDetection(
    clientX: number,
    clientY: number,
    target: EventTarget | null
  ): void {
    const config = deps.getConfig()
    if (
      !deps.isActive() ||
      !config.hoverButton ||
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
      showForVideo(video)
    } else if (
      hoverButtonElement &&
      hoverButtonElement.style.display !== "none"
    ) {
      hideNow()
    }
  }

  function onWindowPointerMove(e: PointerEvent): void {
    const config = deps.getConfig()
    if (
      !deps.isActive() ||
      !config.hoverButton ||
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

  function syncPointerListener(): void {
    if (typeof window === "undefined") return
    const shouldAttach = deps.isActive() && Boolean(deps.getConfig().hoverButton)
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

  function syncForConfigChange(): void {
    syncPointerListener()
    if (!deps.getConfig().hoverButton) {
      cancelScheduledPointerCheck()
      hideNow()
    } else if (hoveredVideoElement) {
      showForVideo(hoveredVideoElement)
    }
  }

  function destroy(): void {
    syncPointerListener()
    cancelScheduledPointerCheck()
    hideNow()
    clearHoverHideTimeout()
    if (hoverButtonHost && hoverButtonHost.parentNode) {
      hoverButtonHost.parentNode.removeChild(hoverButtonHost)
    }
    hoverButtonHost = null
    hoverButtonElement = null
    isPointerOverHoverButton = false
    isFabInteractionLocked = false
  }

  return {
    syncPointerListener,
    syncForConfigChange,
    hideNow,
    destroy
  }
}
