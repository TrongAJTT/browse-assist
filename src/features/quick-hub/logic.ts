/**
 * Quick Hub - Content Script Logic
 * Creates an in-page floating hub button and menu isolated within Shadow DOM.
 * Provides instant on-page access to PiP, Color Picker, Element Toys,
 * Quick Scroll, Reset Zoom, and Clean URL without losing user gesture activation.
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
import {
  getStoredSettings,
  getStoredSiteRules,
  subscribeToSettings,
  subscribeToSiteRules,
  updateFeatureSetting,
  updateStoredSettings
} from "~core/storage"
import { detectPageTheme, observePageTheme } from "~core/themeDetect"
import { showContentToast } from "~core/toast"
import {
  DEFAULT_QUICK_HUB_CONFIG,
  DEFAULT_SITE_RULES,
  normalizeEdgePlacement,
  type FeatureSettings,
  type QuickHubConfig,
  type SiteRule
} from "~core/types"
import { renderQuickHubMenuContent } from "./actions"
import { SPARKLES_ICON_SVG } from "./icons"
import { getShadowStyles } from "./styles"

let isActive = false
let currentConfig: QuickHubConfig = { ...DEFAULT_QUICK_HUB_CONFIG }
let cachedSettings: FeatureSettings | null = null
let cachedSiteRules: SiteRule[] = DEFAULT_SITE_RULES
let settingsUnsubscribe: (() => void) | null = null
let siteRulesUnsubscribe: (() => void) | null = null

// DOM elements
let hostElement: HTMLDivElement | null = null
let shadowRoot: ShadowRoot | null = null
let triggerBtn: HTMLButtonElement | null = null
let menuCard: HTMLDivElement | null = null
let styleElement: HTMLStyleElement | null = null

// State
let isMenuOpen = false
let hideTimeout: number | null = null
let themeObserver: MutationObserver | null = null
let detectedTheme: "dark" | "light" = "dark"
let isPointerListenerAttached = false
let mouseMoveRafId: number | null = null
let latestPointerCoords: { x: number; y: number } | null = null
let cachedTriggerCenter: { x: number; y: number } | null = null
const PROXIMITY_RADIUS = 80 // px distance from corner to reveal

function renderMenuContent(): void {
  if (!menuCard) return
  renderQuickHubMenuContent(menuCard, {
    config: currentConfig,
    settings: cachedSettings,
    siteRules: cachedSiteRules,
    closeMenu
  })
}

function openMenu(): void {
  if (isMenuOpen || !menuCard || !triggerBtn) return
  isMenuOpen = true
  renderMenuContent()
  menuCard.classList.add("qh-menu-open")
  triggerBtn.classList.add("qh-open")
  if (currentConfig.hoverToReveal) {
    triggerBtn.classList.remove("qh-hidden")
    triggerBtn.classList.add("qh-visible")
  }
}

function closeMenu(): void {
  if (!isMenuOpen || !menuCard || !triggerBtn) return
  isMenuOpen = false
  menuCard.classList.remove("qh-menu-open")
  triggerBtn.classList.remove("qh-open")

  if (currentConfig.hoverToReveal) {
    triggerBtn.classList.remove("qh-visible")
    triggerBtn.classList.add("qh-hidden")
  }
}

export function toggleQuickHubMenu(): void {
  if (isMenuOpen) {
    closeMenu()
  } else {
    openMenu()
  }
}

function invalidateTriggerCenterCache(): void {
  cachedTriggerCenter = null
}

function getTriggerCenter(): { x: number; y: number } | null {
  if (!triggerBtn) return null
  if (!cachedTriggerCenter) {
    const rect = triggerBtn.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) {
      return null
    }
    cachedTriggerCenter = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    }
  }
  return cachedTriggerCenter
}

function evaluateProximity(clientX: number, clientY: number): void {
  if (
    !currentConfig.hoverToReveal ||
    isMenuOpen ||
    isFabContextMenuOpen() ||
    isFabRepositioning() ||
    !triggerBtn
  ) {
    return
  }

  const center = getTriggerCenter()
  if (!center) return

  const dist = Math.hypot(center.x - clientX, center.y - clientY)

  if (dist <= PROXIMITY_RADIUS) {
    if (hideTimeout) {
      clearTimeout(hideTimeout)
      hideTimeout = null
    }
    triggerBtn.classList.remove("qh-hidden")
    triggerBtn.classList.add("qh-visible")
  } else {
    if (!hideTimeout && triggerBtn.classList.contains("qh-visible")) {
      hideTimeout = window.setTimeout(() => {
        if (!isMenuOpen && triggerBtn) {
          triggerBtn.classList.remove("qh-visible")
          triggerBtn.classList.add("qh-hidden")
        }
        hideTimeout = null
      }, 450)
    }
  }
}

/**
 * Checks proximity between mouse coordinate and floating trigger button (throttled via rAF).
 */
function handleMouseMove(e: MouseEvent): void {
  if (
    !currentConfig.hoverToReveal ||
    isMenuOpen ||
    isFabContextMenuOpen() ||
    isFabRepositioning() ||
    !triggerBtn
  ) {
    return
  }

  latestPointerCoords = { x: e.clientX, y: e.clientY }
  if (mouseMoveRafId !== null) return

  mouseMoveRafId = requestAnimationFrame(() => {
    mouseMoveRafId = null
    const coords = latestPointerCoords
    latestPointerCoords = null
    if (coords) {
      evaluateProximity(coords.x, coords.y)
    }
  })
}

function syncPointerMoveListener(): void {
  if (typeof window === "undefined") return
  const shouldListen = isActive && Boolean(currentConfig.hoverToReveal)
  if (shouldListen && !isPointerListenerAttached) {
    window.addEventListener("pointermove", handleMouseMove, { passive: true })
    window.addEventListener("resize", invalidateTriggerCenterCache, {
      passive: true
    })
    isPointerListenerAttached = true
  } else if (!shouldListen && isPointerListenerAttached) {
    window.removeEventListener("pointermove", handleMouseMove)
    window.removeEventListener("resize", invalidateTriggerCenterCache)
    isPointerListenerAttached = false
    if (mouseMoveRafId !== null) {
      cancelAnimationFrame(mouseMoveRafId)
      mouseMoveRafId = null
    }
    latestPointerCoords = null
  }
}

/**
 * Closes Quick Hub if clicking outside the shadow DOM host.
 */
function handleDocumentPointerDown(e: MouseEvent): void {
  if (!isMenuOpen) return

  const path = e.composedPath?.() || []
  if (hostElement && path.includes(hostElement)) {
    return
  }
  closeMenu()
}

/**
 * Escape key closes the menu.
 */
function handleDocumentKeyDown(e: KeyboardEvent): void {
  if (isMenuOpen && e.key === "Escape") {
    e.preventDefault()
    e.stopPropagation()
    closeMenu()
  }
}

function createDOM(): void {
  if (hostElement && document.documentElement.contains(hostElement)) return

  detectedTheme = detectPageTheme(cachedSettings?.theme ?? "system")
  const { host, shadow } = createShadowHost("browse-assist-quick-hub-host", {
    mode: "closed",
    theme: detectedTheme,
    zIndex: OVERLAY_Z_INDEX.hud,
    hostCssText: `
      all: initial;
      position: static;
      z-index: ${OVERLAY_Z_INDEX.hud};
    `
  })
  hostElement = host
  shadowRoot = shadow

  styleElement = document.createElement("style")
  styleElement.textContent = getShadowStyles(currentConfig)

  // Floating trigger button
  triggerBtn = document.createElement("button")
  triggerBtn.type = "button"
  triggerBtn.className = `qh-trigger ${
    currentConfig.hoverToReveal ? "qh-proximity qh-hidden" : "qh-persistent"
  }`
  triggerBtn.title = t("features.quickHub.logic.triggerTooltip")
  triggerBtn.setAttribute(
    "aria-label",
    t("features.quickHub.logic.triggerAria")
  )
  triggerBtn.innerHTML = SPARKLES_ICON_SVG
  triggerBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    toggleQuickHubMenu()
  })
  bindFabRightClick(triggerBtn, {
    allowedEdges: ["left", "right", "top", "bottom"],
    getInitialPlacement: () =>
      normalizeEdgePlacement(
        currentConfig.placement ?? currentConfig.corner,
        DEFAULT_QUICK_HUB_CONFIG.placement
      ),
    getBounds: () => ({
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight
    }),
    getTheme: () => detectedTheme,
    onInteractionStart: () => {
      closeMenu()
      if (hideTimeout) {
        clearTimeout(hideTimeout)
        hideTimeout = null
      }
      if (currentConfig.hoverToReveal && triggerBtn) {
        triggerBtn.classList.remove("qh-hidden")
        triggerBtn.classList.add("qh-visible")
      }
    },
    onPreview: (placement) => {
      currentConfig = { ...currentConfig, placement }
      if (styleElement) {
        styleElement.textContent = getShadowStyles(currentConfig)
      }
    },
    onCommit: async (placement) => {
      currentConfig = { ...currentConfig, placement }
      updateStyles()
      await updateStoredSettings((cur) => ({
        ...cur,
        quickHubConfig: {
          ...cur.quickHubConfig,
          placement
        }
      }))
    },
    onInteractionEnd: () => {
      updateStyles()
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
          void openExtensionPopup("quick-hub-settings")
        }
      },
      {
        id: "hide-tab",
        label: t("content.fabMenu.hideOnTab"),
        iconSvg: FAB_MENU_ICONS.eyeOff,
        onSelect: () => {
          dismissFabOnTab("quickHub")
          deactivate()
          showContentToast({
            message: t("content.fabMenu.hiddenOnTab", {
              feature: t("features.quickHub.title")
            }),
            type: "info",
            duration: 1800
          })
        }
      },
      {
        id: "disable",
        label: t("content.fabMenu.disableFeature", {
          feature: t("features.quickHub.title")
        }),
        iconSvg: FAB_MENU_ICONS.power,
        danger: true,
        dividerBefore: true,
        onSelect: () => {
          void updateFeatureSetting("quickHub", false)
        }
      }
    ]
  })

  // Popup Menu
  menuCard = document.createElement("div")
  menuCard.className = "qh-menu"

  shadowRoot.appendChild(styleElement)
  shadowRoot.appendChild(triggerBtn)
  shadowRoot.appendChild(menuCard)
}

function updateThemeOnly(): void {
  const nextTheme = detectPageTheme(cachedSettings?.theme ?? "system")
  if (nextTheme !== detectedTheme) {
    detectedTheme = nextTheme
    applyShadowTheme(hostElement, detectedTheme)
  }
}

function updateStyles(): void {
  detectedTheme = detectPageTheme(cachedSettings?.theme ?? "system")
  applyShadowTheme(hostElement, detectedTheme)
  if (styleElement) {
    styleElement.textContent = getShadowStyles(currentConfig)
  }
  invalidateTriggerCenterCache()
  syncPointerMoveListener()
  if (triggerBtn) {
    if (currentConfig.hoverToReveal) {
      triggerBtn.classList.remove("qh-persistent")
      triggerBtn.classList.add("qh-proximity")
      if (!isMenuOpen) {
        triggerBtn.classList.remove("qh-visible")
        triggerBtn.classList.add("qh-hidden")
      } else {
        triggerBtn.classList.remove("qh-hidden")
        triggerBtn.classList.add("qh-visible")
      }
    } else {
      triggerBtn.classList.remove("qh-proximity", "qh-hidden", "qh-visible")
      triggerBtn.classList.add("qh-persistent")
    }
  }
}

/**
 * Updates runtime Quick Hub config.
 */
export function updateQuickHubConfig(config?: Partial<QuickHubConfig>): void {
  if (!config) return
  currentConfig = { ...currentConfig, ...config }
  updateStyles()
}

export interface QuickHubActivationContext {
  settings?: FeatureSettings
  siteRules?: SiteRule[]
}

/**
 * Activates Quick Hub content script listeners and mounts UI.
 * Accepts pre-resolved settings & siteRules from the content orchestrator
 * to avoid duplicate storage hydration and watchers.
 */
export function activate(
  config?: QuickHubConfig,
  context?: QuickHubActivationContext
): void {
  if (config) {
    currentConfig = { ...currentConfig, ...config }
  }
  if (context?.settings !== undefined) {
    cachedSettings = context.settings
  }
  if (context?.siteRules !== undefined) {
    cachedSiteRules = context.siteRules
  }

  if (isActive) {
    if (context) {
      updateStyles()
      if (isMenuOpen) {
        renderMenuContent()
      }
    }
    return
  }

  if (typeof window === "undefined") return
  isActive = true

  if (context?.settings !== undefined) {
    createDOM()
    updateStyles()
  } else {
    // Standalone activation fallback (e.g. unit tests calling activate() directly)
    Promise.all([getStoredSettings(), getStoredSiteRules()])
      .then(([settings, rules]) => {
        if (!isActive) return
        cachedSettings = settings
        cachedSiteRules = rules
        if (settings?.quickHubConfig) {
          currentConfig = { ...currentConfig, ...settings.quickHubConfig }
        }
        createDOM()
        updateStyles()
      })
      .catch(() => {})

    settingsUnsubscribe = subscribeToSettings((newSettings) => {
      cachedSettings = newSettings
      if (newSettings.quickHubConfig) {
        currentConfig = { ...currentConfig, ...newSettings.quickHubConfig }
        updateStyles()
      }
      if (isMenuOpen) {
        renderMenuContent()
      }
    })

    siteRulesUnsubscribe = subscribeToSiteRules((newRules) => {
      cachedSiteRules = newRules
      if (isMenuOpen) {
        renderMenuContent()
      }
    })
  }

  syncPointerMoveListener()
  window.addEventListener("pointerdown", handleDocumentPointerDown, { capture: true })
  window.addEventListener("keydown", handleDocumentKeyDown, { capture: true })
  themeObserver = observePageTheme(updateThemeOnly)
}

/**
 * Deactivates Quick Hub, removes DOM and listeners.
 */
export function deactivate(): void {
  if (!isActive) return
  isActive = false

  closeMenu()

  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }

  if (settingsUnsubscribe) {
    settingsUnsubscribe()
    settingsUnsubscribe = null
  }

  if (siteRulesUnsubscribe) {
    siteRulesUnsubscribe()
    siteRulesUnsubscribe = null
  }

  syncPointerMoveListener()
  invalidateTriggerCenterCache()
  window.removeEventListener("pointerdown", handleDocumentPointerDown, { capture: true })
  window.removeEventListener("keydown", handleDocumentKeyDown, { capture: true })

  if (hideTimeout) {
    clearTimeout(hideTimeout)
    hideTimeout = null
  }

  if (hostElement && hostElement.parentNode) {
    hostElement.parentNode.removeChild(hostElement)
  }
  hostElement = null
  shadowRoot = null
  triggerBtn = null
  menuCard = null
  styleElement = null
}
