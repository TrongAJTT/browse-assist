/**
 * Quick Scroll Buttons - Content Script Logic
 * Creates isolated floating scroll-to-top & bottom buttons using Shadow DOM.
 * Features smart page luminance detection for dynamic light/dark contrast.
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
import {
  applyPlacementStyle,
  DOWN_ARROW_SVG,
  getQuickScrollStyles,
  RETURN_SVG,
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

// Mutation observer for theme changes on webpage
let themeObserver: MutationObserver | null = null

// Single-slot return memory state
interface ReturnMemorySlot {
  scrollY: number
  target: "top" | "bottom"
}

let returnMemory: ReturnMemorySlot | null = null
let memoryTimer: number | null = null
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
    if (styleElement) {
      styleElement.textContent = getQuickScrollStyles(detectedTheme)
    }
  }
}

function createShadowDOM(): void {
  if (hostElement && document.documentElement.contains(hostElement)) return

  hostElement = document.createElement("div")
  hostElement.id = "browse-assist-quick-scroll-host"
  hostElement.style.all = "initial"

  shadowRoot = hostElement.attachShadow({ mode: "closed" })

  detectedTheme = detectPageTheme(extensionTheme)
  styleElement = document.createElement("style")
  styleElement.textContent = getQuickScrollStyles(detectedTheme)

  containerElement = document.createElement("div")
  containerElement.className = "qs-container"
  applyPlacementStyle(containerElement, currentConfig)
  bindFabRightClick(containerElement, {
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
      if (hideTimer) {
        clearTimeout(hideTimer)
        hideTimer = null
      }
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
  btnBottom.setAttribute("aria-label", t("features.quickScroll.logic.scrollToBottom"))
  btnBottom.title = t("features.quickScroll.logic.scrollToBottom")
  btnBottom.innerHTML = DOWN_ARROW_SVG
  btnBottom.addEventListener("click", handleScrollBottomClick)

  containerElement.appendChild(btnTop)
  containerElement.appendChild(btnBottom)

  shadowRoot.appendChild(styleElement)
  shadowRoot.appendChild(containerElement)

  document.documentElement.appendChild(hostElement)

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

  if (returnMemory?.target === "top" && returnMemory.scrollY > 0) {
    window.scrollTo({
      top: returnMemory.scrollY,
      behavior: "smooth"
    })
    resetReturnMemory()
    return
  }

  resetReturnMemory()

  const scrollY = window.scrollY || document.documentElement.scrollTop || 0

  if (currentConfig.enableReturnMemory && scrollY > 0) {
    returnMemory = {
      scrollY,
      target: "top"
    }

    if (btnTop) {
      btnTop.title = t("features.quickScroll.logic.returnToPrevious")
      btnTop.innerHTML = RETURN_SVG
    }

    if (memoryTimer) clearTimeout(memoryTimer)
    memoryTimer = window.setTimeout(() => {
      resetReturnMemory()
    }, 6000)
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

  if (returnMemory?.target === "bottom" && returnMemory.scrollY >= 0) {
    window.scrollTo({
      top: returnMemory.scrollY,
      behavior: "smooth"
    })
    resetReturnMemory()
    return
  }

  resetReturnMemory()

  const scrollY = window.scrollY || document.documentElement.scrollTop || 0
  const maxScroll = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight
  )

  if (currentConfig.enableReturnMemory && scrollY < maxScroll - 100) {
    returnMemory = {
      scrollY,
      target: "bottom"
    }

    if (btnBottom) {
      btnBottom.title = t("features.quickScroll.logic.returnToPrevious")
      btnBottom.innerHTML = RETURN_SVG
    }

    if (memoryTimer) clearTimeout(memoryTimer)
    memoryTimer = window.setTimeout(() => {
      resetReturnMemory()
    }, 6000)
  }

  window.scrollTo({
    top: maxScroll,
    behavior: "smooth"
  })
}

function resetReturnMemory(): void {
  returnMemory = null
  if (memoryTimer) {
    clearTimeout(memoryTimer)
    memoryTimer = null
  }
  if (btnTop) {
    btnTop.title = t("features.quickScroll.logic.scrollToTop")
    btnTop.innerHTML = UP_ARROW_SVG
  }
  if (btnBottom) {
    btnBottom.title = t("features.quickScroll.logic.scrollToBottom")
    btnBottom.innerHTML = DOWN_ARROW_SVG
  }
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

  const hasActiveTopReturn = returnMemory?.target === "top"
  const canScrollUp = scrollY > SCROLL_THRESHOLD || hasActiveTopReturn

  const hasActiveBottomReturn = returnMemory?.target === "bottom"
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
      resetReturnMemory()
    }
  }

  if (canScrollDown) {
    btnBottom.classList.remove("qs-hidden")
  } else {
    btnBottom.classList.add("qs-hidden")
    if (hasActiveBottomReturn) {
      resetReturnMemory()
    }
  }

  if (currentConfig.autoHide) {
    containerElement.classList.remove("qs-dimmed")

    if (hideTimer) clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      if (!isFabContextMenuOpen() && !isFabRepositioning()) {
        containerElement?.classList.add("qs-dimmed")
      }
    }, 2400)
  } else {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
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
    window.addEventListener("browse-assist:smooth-scroll-start", onSmoothScrollStart)
    window.addEventListener("browse-assist:smooth-scroll-end", onSmoothScrollEnd)
  } else if (containerElement) {
    applyPlacementStyle(containerElement, currentConfig)
    updateThemeStyles()
  }

  updateButtonsVisibility()
}

export function deactivate(): void {
  if (!isActive) return
  isActive = false

  window.removeEventListener("scroll", onScroll)
  window.removeEventListener("resize", onScroll)
  window.removeEventListener("browse-assist:smooth-scroll-start", onSmoothScrollStart)
  window.removeEventListener("browse-assist:smooth-scroll-end", onSmoothScrollEnd)

  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }

  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
  if (memoryTimer) {
    clearTimeout(memoryTimer)
    memoryTimer = null
  }

  if (hostElement && hostElement.parentNode) {
    hostElement.parentNode.removeChild(hostElement)
  }

  hostElement = null
  shadowRoot = null
  containerElement = null
  btnTop = null
  btnBottom = null
  styleElement = null
  returnMemory = null
  isSmoothScrolling = false
  isTicking = false
}
