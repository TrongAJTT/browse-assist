/**
 * Quick Hub - Action Menu Renderers & Site Rules Footer
 */

import { isColorPickerSupported } from "~core/browserDetect"
import { t } from "~core/i18n"
import { cleanUrl, copyToClipboard, showCopiedFeedback } from "~core/linkUtils"
import { openExtensionPopup } from "~core/popupHelper"
import { isFeatureBlockedOnUrl, matchesSitePattern } from "~core/siteRules"
import { showContentToast } from "~core/toast"
import {
  normalizeQuickHubActionOrder,
  normalizeQuickHubHiddenActions,
  type FeatureKey,
  type FeatureSettings,
  type QuickHubActionId,
  type QuickHubConfig,
  type SiteRule
} from "~core/types"
import {
  isRightClickActive,
  toggleRightClick
} from "~features/allow-right-click/logic"
import { pickColor } from "~features/color-picker/logic"
import { startZapping as startElementToys } from "~features/element-toys/logic"
import { resetZoom as resetMouseZoom } from "~features/mouse-zoom/logic"
import { togglePictureInPicture } from "~features/picture-in-picture/logic"
import { captureActiveVideoFrame } from "~features/video-wheel-control/logic"
import {
  ARROW_DOWN_SVG,
  ARROW_UP_SVG,
  CAMERA_SVG,
  EYEDROPPER_ICON_SVG,
  LINK_SVG,
  MARKDOWN_SVG,
  PIP_ICON_SVG,
  RIGHT_CLICK_SVG,
  SHIELD_SVG,
  ZAP_ICON_SVG,
  ZOOM_SVG
} from "./icons"

export interface QuickHubMenuContext {
  config: QuickHubConfig
  settings: FeatureSettings | null
  siteRules: SiteRule[]
  closeMenu: () => void
}

function markButtonIfSiteBlocked(
  btn: HTMLButtonElement,
  featureKey: FeatureKey,
  siteRules: SiteRule[]
): boolean {
  if (!isFeatureBlockedOnUrl(featureKey, window.location.href, siteRules)) {
    return false
  }
  btn.disabled = true
  btn.classList.add("qh-item-blocked")
  btn.title = t("siteRules.siteOffQuickHubTip")
  const badge = document.createElement("span")
  badge.className = "qh-site-off-badge"
  badge.textContent = t("siteRules.siteOffBadge")
  btn.appendChild(badge)
  return true
}

const ACTION_RENDERERS: Record<
  QuickHubActionId,
  (list: HTMLElement, ctx: QuickHubMenuContext, settings: FeatureSettings) => boolean
> = {
  pip: (list, ctx, settings) => {
    if (
      !settings.pictureInPicture ||
      settings.featureLayout?.hidden?.includes("pictureInPicture")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-pip">${PIP_ICON_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.pipTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "pictureInPicture", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        togglePictureInPicture().catch(() => {})
      })
    }
    list.appendChild(btn)
    return true
  },
  colorPicker: (list, ctx, settings) => {
    if (
      !isColorPickerSupported ||
      !settings.colorPicker ||
      settings.featureLayout?.hidden?.includes("colorPicker")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-color">${EYEDROPPER_ICON_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.colorPickerTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "colorPicker", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        pickColor().catch(() => {})
      })
    }
    list.appendChild(btn)
    return true
  },
  elementToys: (list, ctx, settings) => {
    const isEnabled = settings.elementToys
    const isHidden = settings.featureLayout?.hidden?.includes("elementToys")

    if (!isEnabled || isHidden) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-zap">${ZAP_ICON_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.elementToysTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "elementToys", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        startElementToys()
      })
    }
    list.appendChild(btn)
    return true
  },
  scrollTop: (list, ctx, settings) => {
    if (
      !settings.quickScroll ||
      settings.featureLayout?.hidden?.includes("quickScroll")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-scroll">${ARROW_UP_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.scrollTopTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "quickScroll", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        window.scrollTo({ top: 0, behavior: "smooth" })
      })
    }
    list.appendChild(btn)
    return true
  },
  scrollBottom: (list, ctx, settings) => {
    if (
      !settings.quickScroll ||
      settings.featureLayout?.hidden?.includes("quickScroll") ||
      settings.quickScrollConfig?.buttonsMode === "top-only"
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-scroll">${ARROW_DOWN_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.scrollBottomTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "quickScroll", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        const scrollHeight = Math.max(
          document.body.scrollHeight,
          document.documentElement.scrollHeight
        )
        window.scrollTo({ top: scrollHeight, behavior: "smooth" })
      })
    }
    list.appendChild(btn)
    return true
  },
  resetZoom: (list, ctx, settings) => {
    if (
      !settings.mouseZoom ||
      settings.featureLayout?.hidden?.includes("mouseZoom")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-zoom">${ZOOM_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.resetZoomTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "mouseZoom", ctx.siteRules)) {
      btn.addEventListener("click", () => {
        ctx.closeMenu()
        resetMouseZoom()
      })
    }
    list.appendChild(btn)
    return true
  },
  cleanUrl: (list, ctx, settings) => {
    if (
      !settings.contextMenuActions ||
      settings.featureLayout?.hidden?.includes("contextMenuActions")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-link">${LINK_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.cleanUrlTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "contextMenuActions", ctx.siteRules)) {
      btn.addEventListener("click", async () => {
        const rawUrl = window.location.href
        const cleaned = cleanUrl(rawUrl)
        const ok = await copyToClipboard(cleaned)
        ctx.closeMenu()
        if (ok) {
          showCopiedFeedback(t("features.quickHub.logic.cleanUrlCopied"), cleaned)
        }
      })
    }
    list.appendChild(btn)
    return true
  },
  allowRightClick: (list, ctx, settings) => {
    if (settings.featureLayout?.hidden?.includes("allowRightClick")) {
      return false
    }
    const active = isRightClickActive()
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-rightclick">${RIGHT_CLICK_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.allowRightClickTitle")}</span>
      </div>
      ${active ? `<span class="qh-status-dot"></span>` : ""}
    `
    btn.addEventListener("click", () => {
      ctx.closeMenu()
      toggleRightClick(true)
    })
    list.appendChild(btn)
    return true
  },
  copyMarkdown: (list, ctx, settings) => {
    if (
      !settings.contextMenuActions ||
      settings.featureLayout?.hidden?.includes("contextMenuActions")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-markdown">${MARKDOWN_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.copyMarkdownTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "contextMenuActions", ctx.siteRules)) {
      btn.addEventListener("click", async () => {
        const cleaned = cleanUrl(window.location.href)
        const title = (document.title || cleaned).replace(/[[\]]/g, "\\$&")
        const markdown = `[${title}](${cleaned})`
        const ok = await copyToClipboard(markdown)
        ctx.closeMenu()
        if (ok) {
          showCopiedFeedback(t("features.quickHub.logic.markdownCopied"), markdown)
        }
      })
    }
    list.appendChild(btn)
    return true
  },
  videoScreenshot: (list, ctx, settings) => {
    if (
      !settings.videoWheelControl ||
      settings.featureLayout?.hidden?.includes("videoWheelControl")
    ) {
      return false
    }
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "qh-item"
    btn.innerHTML = `
      <div class="qh-item-content">
        <div class="qh-icon-box qh-icon-camera">${CAMERA_SVG}</div>
        <span class="qh-item-name">${t("features.quickHub.settings.actions.videoScreenshotTitle")}</span>
      </div>
    `
    if (!markButtonIfSiteBlocked(btn, "videoWheelControl", ctx.siteRules)) {
      btn.addEventListener("click", async () => {
        ctx.closeMenu()
        const captured = await captureActiveVideoFrame()
        if (!captured) {
          showContentToast({
            message: t("features.quickHub.logic.noVideoFound"),
            type: "warning",
            duration: 1800
          })
        }
      })
    }
    list.appendChild(btn)
    return true
  }
}

export function renderQuickHubMenuContent(
  menuCard: HTMLDivElement,
  ctx: QuickHubMenuContext
): void {
  menuCard.innerHTML = ""

  // Items List
  const list = document.createElement("div")
  list.className = "qh-items-list"

  let renderedCount = 0
  const { settings } = ctx

  if (settings) {
    const fullOrder = normalizeQuickHubActionOrder(ctx.config.actionOrder)
    const hiddenSet = new Set(
      normalizeQuickHubHiddenActions(ctx.config.hiddenActions)
    )

    for (const actionId of fullOrder) {
      if (hiddenSet.has(actionId)) continue
      const renderer = ACTION_RENDERERS[actionId]
      if (renderer && renderer(list, ctx, settings)) {
        renderedCount++
      }
    }
  }

  if (renderedCount === 0) {
    const empty = document.createElement("div")
    empty.className = "qh-empty-msg"
    empty.textContent = t("features.quickHub.logic.noToolsActive")
    list.appendChild(empty)
  }

  menuCard.appendChild(list)

  // Persistent Site Rules Footer
  const matchingRules = ctx.siteRules.filter(
    (r) => r.enabled && matchesSitePattern(window.location.href, r.pattern)
  )
  const footer = document.createElement("div")
  footer.className = "qh-footer"

  const footerBtn = document.createElement("button")
  footerBtn.type = "button"
  footerBtn.className =
    matchingRules.length > 0
      ? "qh-footer-btn qh-footer-active"
      : "qh-footer-btn"
  footerBtn.title =
    matchingRules.length > 0
      ? t("features.quickHub.logic.siteRulesActiveTip")
      : t("features.quickHub.logic.siteRulesAddTip")
  footerBtn.innerHTML = `
    <span class="qh-icon-box">${SHIELD_SVG}</span>
    <span class="qh-footer-label">${
      matchingRules.length > 0
        ? t("features.quickHub.logic.siteRulesActive", {
            count: matchingRules.length
          })
        : t("features.quickHub.logic.siteRulesAdd")
    }</span>
  `
  footerBtn.addEventListener("click", () => {
    ctx.closeMenu()
    Promise.resolve(
      openExtensionPopup("site-rules", window.location.href)
    ).catch(() => {})
  })
  footer.appendChild(footerBtn)
  menuCard.appendChild(footer)
}
