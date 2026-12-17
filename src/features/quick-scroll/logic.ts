/**
 * Quick Scroll Buttons - Content Script Orchestrator
 * Creates isolated floating scroll-to-top & bottom buttons using Shadow DOM.
 * Coordinates visibility, FAB context menu, Return Memory, and Hold-to-Pan Autoscroll.
 */

import {
  bindFabRightClick,
  dismissFabOnTab,
  FAB_MENU_ICONS,
  isFabContextMenuOpen,
  isFabRepositioning
} from "~core/fab"
import { t } from "~core/i18n"
import { openExtensionPopup } from "~core/popupHelper"
import { applyShadowTheme, createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import { updateFeatureSetting, updateStoredSettings } from "~core/storage"
import { detectPageTheme } from "~core/themeDetect"
import { showContentToast } from "~core/toast"
import {
  DEFAULT_QUICK_SCROLL_CONFIG,
  normalizeEdgePlacement,
  type QuickScrollConfig,
  type ThemeMode
} from "~core/types"
import { hasNativeScrollButton } from "./nativeDetect"
import { createPanController, type PanController } from "./panController"
import { createPanOverlay, type PanOverlayController } from "./panOverlay"
import {
  createReturnMemoryController,
  type ReturnMemoryController
} from "./returnMemory"
import {
  applyPlacementStyle,
  DOWN_ARROW_SVG,
  getQuickScrollStyles,
  UP_ARROW_SVG
} from "./styles"

let isActive = false
let currentConfig: QuickScrollConfig = DEFAULT_QUICK_SCROLL_CONFIG
let extensionTheme: ThemeMode = "system"

// DOM References
let hostElement: HTMLDivElement | null = null
let shadowRoot: ShadowRoot | null = null
let containerElement: HTMLDivElement | null = null
let btnTop: HTMLButtonElement | null = null
let btnBottom: HTMLButtonElement | null = null
let styleElement: HTMLStyleElement | null = null

// Feature Sub-Controllers
let returnMemoryController: ReturnMemoryController | null = null
let panOverlayController: PanOverlayController | null = null
let panController: PanController | null = null
let unbindFabRightClick: (() => void) | null = null

// Mutation observer for theme changes on webpage
let themeObserver: MutationObserver | null = null

let hideTimer: number | null = null
let isTicking = false
let isSmoothScrolling = false
let detectedTheme: "dark" | "light" = "dark"

const MIN_PAGE_RATIO = 1.6 // Minimum document height / viewport height
const SCROLL_THRESHOLD = 300 // px threshold to show top or bottom button

function updateThemeStyles(): void {
  const newTheme = detectPageTheme(extensionTheme)
  if (newTheme !== detectedTheme || !styleElement) {
    detectedTheme = newTheme
    applyShadowTheme(hostElement, detectedTheme)
    if (styleElement) {
      styleElement.textContent = getQuickScrollStyles()
    }
  }
}

function getResolvedEdge(): "left" | "right" {
  const placement = normalizeEdgePlacement(
    currentConfig.placement ?? currentConfig.position,
    DEFAULT_QUICK_SCROLL_CONFIG.placement
  )
  return placement.edge === "left" ? "left" : "right"
}

function clearHideTimer(): void {
  if (hideTimer !== null) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function createShadowDOM(): void {
  if (hostElement && document.documentElement.contains(hostElement)) return

  detectedTheme = detectPageTheme(extensionTheme)
  const { host, shadow } = createShadowHost("browse-assist-quick-scroll-host", {
    mode: "closed",
    theme: detectedTheme,
    zIndex: OVERLAY_Z_INDEX.fab
  })
  hostElement = host
  shadowRoot = shadow

  styleElement = document.createElement("style")
  styleElement.textContent = getQuickScrollStyles()

  containerElement = document.createElement("div")
  containerElement.className = "qs-container"
  applyPlacementStyle(containerElement, currentConfig)

  unbindFabRightClick = bindFabRightClick(containerElement, {
    allowedEdges: ["left", "right"],
    getInitialPlacement: () =>
      normalizeEdgePlacement(
        currentConfig.placement ?? currentConfig.position,
        DEFAULT_QUICK_SCROLL_CONFIG.placement
      ),
    getBounds: () => ({
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight
    }),
    getTheme: () => detectedTheme,
    onInteractionStart: () => {
      panController?.cancel()
      clearHideTimer()
      containerElement?.classList.remove("qs-dimmed")
    },
    onPreview: (placement) => {
      currentConfig = { ...currentConfig, placement }
      if (containerElement) {
        applyPlacementStyle(containerElement, currentConfig)
      }
    },
    onCommit: async (placement) => {
      currentConfig = { ...currentConfig, placement }
      if (containerElement) {
        applyPlacementStyle(containerElement, currentConfig)
      }
      await updateStoredSettings((cur) => ({
        ...cur,
        quickScrollConfig: {
          ...cur.quickScrollConfig,
          placement
        }
      }))
    },
    onInteractionEnd: () => {
      updateButtonsVisibility()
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
          void openExtensionPopup("quick-scroll-settings")
        }
      },
      {
        id: "hide-tab",
        label: t("content.fabMenu.hideOnTab"),
        iconSvg: FAB_MENU_ICONS.eyeOff,
        onSelect: () => {
          dismissFabOnTab("quickScroll")
          deactivate()
          showContentToast({
            message: t("content.fabMenu.hiddenOnTab", {
              feature: t("features.quickScroll.title")
            }),
            type: "info",
            duration: 1800
          })
        }
      },
      {
        id: "disable",
        label: t("content.fabMenu.disableFeature", {
          feature: t("features.quickScroll.title")
        }),
        iconSvg: FAB_MENU_ICONS.power,
        danger: true,
        dividerBefore: true,
        onSelect: () => {
          void updateFeatureSetting("quickScroll", false)
        }
      }
    ]
  })

  // Button Scroll to Top
  btnTop = document.createElement("button")
  btnTop.className = "qs-button qs-hidden"
  btnTop.setAttribute("aria-label", t("features.quickScroll.logic.scrollToTop"))
  btnTop.title = t("features.quickScroll.logic.scrollToTop")
  btnTop.innerHTML = UP_ARROW_SVG
  btnTop.addEventListener("click", handleScrollTopClick)

  // Button Scroll to Bottom
  btnBottom = document.createElement("button")
  btnBottom.className = "qs-button qs-hidden"
  btnBottom.setAttribute(
    "aria-label",
    t("features.quickScroll.logic.scrollToBottom")
  )
  btnBottom.title = t("features.quickScroll.logic.scrollToBottom")
  btnBottom.innerHTML = DOWN_ARROW_SVG
  btnBottom.addEventListener("click", handleScrollBottomClick)

  containerElement.appendChild(btnTop)
  containerElement.appendChild(btnBottom)

  shadowRoot.appendChild(styleElement)
  shadowRoot.appendChild(containerElement)

  returnMemoryController = createReturnMemoryController(btnTop, btnBottom)
  panOverlayController = createPanOverlay(shadowRoot)
  panController = createPanController({
    container: containerElement,
    overlay: panOverlayController,
    isEnabled: () =>
      currentConfig.enableAutoScrollPan ??
      DEFAULT_QUICK_SCROLL_CONFIG.enableAutoScrollPan ??
      true,
    canStart: () =>
      !isFabContextMenuOpen() &&
      !isFabRepositioning() &&
      !containerElement?.classList.contains("qs-hidden"),
    getEdge: getResolvedEdge,
    getAriaLabel: () => t("features.quickScroll.logic.panScrollZone"),
    scrollBy: (dx, dy) => window.scrollBy(dx, dy),
    getScrollY: () => window.scrollY || document.documentElement.scrollTop || 0,
    onPanStart: () => {
      clearHideTimer()
      containerElement?.classList.remove("qs-dimmed")
      returnMemoryController?.reset()
      window.dispatchEvent(new CustomEvent("browse-assist:cancel-scroll"))
    },
    onPanEnd: () => {
      updateButtonsVisibility()
    }
  })

  // Observe potential page theme changes (e.g. user clicks dark/light mode button on site)
  if (!themeObserver && document.documentElement) {
    themeObserver = new MutationObserver(() => {
      updateThemeStyles()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-color-mode", "style"]
    })
  }
}

function handleScrollTopClick(e: MouseEvent): void {
  e.stopPropagation()
  e.preventDefault()
  window.dispatchEvent(new CustomEvent("browse-assist:cancel-scroll"))

  const savedY = returnMemoryController?.tryConsumeReturn("top")
  if (savedY !== null && savedY !== undefined) {
    window.scrollTo({
      top: savedY,
      behavior: "smooth"
    })
    return
  }

  returnMemoryController?.reset()

  const scrollY = window.scrollY || document.documentElement.scrollTop || 0
  if (currentConfig.enableReturnMemory && scrollY > 0) {
    returnMemoryController?.savePosition("top", scrollY)
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  })
}

function handleScrollBottomClick(e: MouseEvent): void {
  e.stopPropagation()
  e.preventDefault()
  window.dispatchEvent(new CustomEvent("browse-assist:cancel-scroll"))

  const savedY = returnMemoryController?.tryConsumeReturn("bottom")
  if (savedY !== null && savedY !== undefined) {
    window.scrollTo({
      top: savedY,
      behavior: "smooth"
    })
    return
  }

  returnMemoryController?.reset()

  const scrollY = window.scrollY || document.documentElement.scrollTop || 0
  const maxScroll = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight
  )

  if (currentConfig.enableReturnMemory && scrollY < maxScroll - 100) {
    returnMemoryController?.savePosition("bottom", scrollY)
  }

  window.scrollTo({
    top: maxScroll,
    behavior: "smooth"
  })
}

function updateButtonsVisibility(): void {
  if (!containerElement || !btnTop || !btnBottom) return

  if (currentConfig.hideOnNativeButton && hasNativeScrollButton()) {
    containerElement.classList.add("qs-hidden")
    return
  }

  const scrollY = window.scrollY || document.documentElement.scrollTop || 0
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight || 0
  const totalHeight = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight,
    document.body.offsetHeight,
    document.documentElement.offsetHeight
  )

  const isPageScrollable = totalHeight > viewportHeight * MIN_PAGE_RATIO

  if (!isPageScrollable) {
    containerElement.classList.add("qs-hidden")
    return
  }

  const distanceToBottom = totalHeight - (scrollY + viewportHeight)
  const activeReturnTarget = returnMemoryController?.getActiveTarget()

  const hasActiveTopReturn = activeReturnTarget === "top"
  const canScrollUp = scrollY > SCROLL_THRESHOLD || hasActiveTopReturn

  const hasActiveBottomReturn = activeReturnTarget === "bottom"
  const canScrollDown =
    (currentConfig.buttonsMode === "both" &&
      scrollY > SCROLL_THRESHOLD &&
      distanceToBottom > SCROLL_THRESHOLD) ||
    hasActiveBottomReturn

  if (!canScrollUp && !canScrollDown) {
    containerElement.classList.add("qs-hidden")
    return
  }

  containerElement.classList.remove("qs-hidden")

  if (canScrollUp) {
    btnTop.classList.remove("qs-hidden")
  } else {
    btnTop.classList.add("qs-hidden")
    if (hasActiveTopReturn) {
      returnMemoryController?.reset()
    }
  }

  if (canScrollDown) {
    btnBottom.classList.remove("qs-hidden")
  } else {
    btnBottom.classList.add("qs-hidden")
    if (hasActiveBottomReturn) {
      returnMemoryController?.reset()
    }
  }

  if (currentConfig.autoHide) {
    containerElement.classList.remove("qs-dimmed")

    clearHideTimer()
    hideTimer = window.setTimeout(() => {
      if (
        !isFabContextMenuOpen() &&
        !isFabRepositioning() &&
        !panController?.isActive()
      ) {
        containerElement?.classList.add("qs-dimmed")
      }
    }, 2400)
  } else {
    clearHideTimer()
    containerElement.classList.remove("qs-dimmed")
  }
}

function onScroll(): void {
  if (isSmoothScrolling) return

  if (!isTicking) {
    window.requestAnimationFrame(() => {
      updateButtonsVisibility()
      isTicking = false
    })
    isTicking = true
  }
}

function onSmoothScrollStart(): void {
  isSmoothScrolling = true
}

function onSmoothScrollEnd(): void {
  isSmoothScrolling = false
  isTicking = false
  onScroll()
}

export function activate(
  config: QuickScrollConfig = DEFAULT_QUICK_SCROLL_CONFIG,
  theme: ThemeMode = "system"
): void {
  currentConfig = config
  extensionTheme = theme

  if (!isActive) {
    isActive = true
    createShadowDOM()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    window.addEventListener(
      "browse-assist:smooth-scroll-start",
      onSmoothScrollStart
    )
    window.addEventListener(
      "browse-assist:smooth-scroll-end",
      onSmoothScrollEnd
    )
  } else if (containerElement) {
    applyPlacementStyle(containerElement, currentConfig)
    updateThemeStyles()
    if (
      !(
        currentConfig.enableAutoScrollPan ??
        DEFAULT_QUICK_SCROLL_CONFIG.enableAutoScrollPan ??
        true
      )
    ) {
      panController?.cancel()
    }
  }

  updateButtonsVisibility()
}

export function deactivate(): void {
  if (!isActive) return
  isActive = false

  window.removeEventListener("scroll", onScroll)
  window.removeEventListener("resize", onScroll)
  window.removeEventListener(
    "browse-assist:smooth-scroll-start",
    onSmoothScrollStart
  )
  window.removeEventListener(
    "browse-assist:smooth-scroll-end",
    onSmoothScrollEnd
  )

  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }

  clearHideTimer()

  panController?.destroy()
  panController = null
  panOverlayController?.destroy()
  panOverlayController = null
  returnMemoryController?.destroy()
  returnMemoryController = null
  unbindFabRightClick?.()
  unbindFabRightClick = null

  if (hostElement && hostElement.parentNode) {
    hostElement.parentNode.removeChild(hostElement)
  }

  hostElement = null
  shadowRoot = null
  containerElement = null
  btnTop = null
  btnBottom = null
  styleElement = null
  isSmoothScrolling = false
  isTicking = false
}
