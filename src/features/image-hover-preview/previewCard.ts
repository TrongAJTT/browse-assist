/**
 * Image Hover Preview - Shadow DOM Card, Footer, Pin Indicator & Morph Animator
 */

import {
  DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
  type ImageHoverPreviewConfig
} from "~core/types"
import type { ViewportSize, ZoomPanState } from "./zoomPan"

export interface CardRect {
  left: number
  top: number
  width: number
  height: number
}

export interface PreviewCardCallbacks {
  onUnpinClick: () => void
  onZoomResetClick: () => void
  onViewportMouseDown: (e: MouseEvent) => void
  onViewportDblClick: (e: MouseEvent) => void
}

const FOOTER_ESTIMATED_HEIGHT = 28

const PIN_ICON_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>`

export class PreviewCardController {
  private hostElement: HTMLDivElement | null = null
  private shadowRoot: ShadowRoot | null = null
  private cardElement: HTMLDivElement | null = null
  private viewportElement: HTMLDivElement | null = null
  private previewImg: HTMLImageElement | null = null
  private footerElement: HTMLDivElement | null = null
  private pinButton: HTMLButtonElement | null = null
  private zoomBadge: HTMLButtonElement | null = null
  private dimensionsBadge: HTMLDivElement | null = null

  private activeAnimation: Animation | null = null
  private lastViewportSize: ViewportSize = { width: 0, height: 0 }
  private lastCardRect: CardRect | null = null
  private footerVisible = false
  private pinned = false
  private callbacks: PreviewCardCallbacks

  constructor(callbacks: PreviewCardCallbacks) {
    this.callbacks = callbacks
  }

  public ensureMounted(): void {
    if (this.hostElement && document.documentElement.contains(this.hostElement)) {
      return
    }

    this.hostElement = document.createElement("div")
    this.hostElement.id = "browse-assist-image-preview-host"
    this.hostElement.setAttribute("data-browse-assist-internal", "true")
    this.hostElement.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2147483646;
    `
    document.documentElement.appendChild(this.hostElement)

    this.shadowRoot = this.hostElement.attachShadow({ mode: "closed" })

    const style = document.createElement("style")
    style.textContent = `
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      @keyframes ihp-zoom-in {
        from {
          opacity: 0;
          transform: scale(0.93);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      @keyframes ihp-fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes ihp-slide-in {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .ihp-card {
        position: fixed;
        display: none;
        flex-direction: column;
        border-radius: 12px;
        overflow: hidden;
        background: rgba(15, 23, 42, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(0, 0, 0, 0.25);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        pointer-events: none;
        transition: border-color 0.14s ease-out, box-shadow 0.14s ease-out;
      }
      .ihp-card.ihp-visible {
        display: flex;
      }
      .ihp-card.ihp-pinned {
        pointer-events: auto;
        border-color: rgba(56, 189, 248, 0.55);
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(56, 189, 248, 0.28);
      }
      .ihp-card.ihp-visible[data-animation="zoom"] {
        animation: ihp-zoom-in 0.16s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .ihp-card.ihp-visible[data-animation="fade"] {
        animation: ihp-fade-in 0.14s ease-out both;
      }
      .ihp-card.ihp-visible[data-animation="slide"] {
        animation: ihp-slide-in 0.16s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .ihp-card.ihp-visible[data-animation="none"],
      .ihp-card.ihp-visible[data-animation="morph"] {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .ihp-card.ihp-visible {
          animation: none !important;
        }
      }
      .ihp-viewport {
        position: relative;
        overflow: hidden;
        background: rgba(0, 0, 0, 0.25);
        user-select: none;
      }
      .ihp-card.ihp-pinned .ihp-viewport {
        cursor: zoom-in;
      }
      .ihp-card.ihp-pinned[data-zoomed="true"] .ihp-viewport {
        cursor: grab;
      }
      .ihp-card.ihp-pinned[data-dragging="true"] .ihp-viewport {
        cursor: grabbing;
      }
      .ihp-img {
        display: block;
        object-fit: contain;
        transform-origin: 0 0;
        user-select: none;
        -webkit-user-drag: none;
      }
      .ihp-footer {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-height: 28px;
        padding: 4px 10px;
        background: rgba(15, 23, 42, 0.98);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        font-weight: 600;
        color: #e2e8f0;
        user-select: none;
      }
      .ihp-footer.ihp-footer-visible {
        display: flex;
      }
      .ihp-footer-left {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .ihp-pin-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        border-radius: 6px;
        border: 1px solid transparent;
        background: transparent;
        color: rgba(148, 163, 184, 0.55);
        cursor: default;
        transition: color 0.12s ease, background-color 0.12s ease, border-color 0.12s ease;
      }
      .ihp-card.ihp-pinned .ihp-pin-btn {
        color: #38bdf8;
        background: rgba(56, 189, 248, 0.15);
        border-color: rgba(56, 189, 248, 0.35);
        cursor: pointer;
      }
      .ihp-card.ihp-pinned .ihp-pin-btn:hover {
        background: rgba(56, 189, 248, 0.25);
      }
      .ihp-zoom-badge {
        display: none;
        align-items: center;
        padding: 1px 6px;
        border-radius: 5px;
        border: 1px solid rgba(56, 189, 248, 0.3);
        background: rgba(56, 189, 248, 0.12);
        color: #7dd3fc;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .ihp-zoom-badge.ihp-zoom-visible {
        display: inline-flex;
      }
      .ihp-badge {
        margin-left: auto;
        color: #cbd5e1;
        white-space: nowrap;
      }
    `

    this.cardElement = document.createElement("div")
    this.cardElement.className = "ihp-card"

    this.viewportElement = document.createElement("div")
    this.viewportElement.className = "ihp-viewport"

    this.previewImg = document.createElement("img")
    this.previewImg.className = "ihp-img"
    this.previewImg.alt = ""
    this.previewImg.draggable = false
    this.previewImg.addEventListener("dragstart", (e) => e.preventDefault())

    this.viewportElement.appendChild(this.previewImg)
    this.viewportElement.addEventListener("mousedown", (e) => {
      if (!this.pinned) return
      this.callbacks.onViewportMouseDown(e)
    })
    this.viewportElement.addEventListener("dblclick", (e) => {
      if (!this.pinned) return
      this.callbacks.onViewportDblClick(e)
    })

    this.footerElement = document.createElement("div")
    this.footerElement.className = "ihp-footer"

    const footerLeft = document.createElement("div")
    footerLeft.className = "ihp-footer-left"

    this.pinButton = document.createElement("button")
    this.pinButton.type = "button"
    this.pinButton.className = "ihp-pin-btn"
    this.pinButton.innerHTML = PIN_ICON_SVG
    this.pinButton.addEventListener("mousedown", (e) => {
      if (this.pinned) {
        e.stopPropagation()
      }
    })
    this.pinButton.addEventListener("click", (e) => {
      if (!this.pinned) return
      e.stopPropagation()
      this.callbacks.onUnpinClick()
    })

    this.zoomBadge = document.createElement("button")
    this.zoomBadge.type = "button"
    this.zoomBadge.className = "ihp-zoom-badge"
    this.zoomBadge.addEventListener("mousedown", (e) => {
      if (this.pinned) {
        e.stopPropagation()
      }
    })
    this.zoomBadge.addEventListener("click", (e) => {
      if (!this.pinned) return
      e.stopPropagation()
      this.callbacks.onZoomResetClick()
    })

    footerLeft.appendChild(this.pinButton)
    footerLeft.appendChild(this.zoomBadge)

    this.dimensionsBadge = document.createElement("div")
    this.dimensionsBadge.className = "ihp-badge"

    this.footerElement.appendChild(footerLeft)
    this.footerElement.appendChild(this.dimensionsBadge)

    this.cardElement.appendChild(this.viewportElement)
    this.cardElement.appendChild(this.footerElement)

    this.shadowRoot.appendChild(style)
    this.shadowRoot.appendChild(this.cardElement)
  }

  public getImageElement(): HTMLImageElement | null {
    return this.previewImg
  }

  public getViewportSize(): ViewportSize {
    return this.lastViewportSize
  }

  public getViewportLocalCoordinates(
    clientX: number,
    clientY: number
  ): { x: number; y: number } {
    const rect = this.viewportElement?.getBoundingClientRect()
    if (rect && rect.width > 0 && rect.height > 0) {
      return {
        x: Math.max(0, Math.min(rect.width, clientX - rect.left)),
        y: Math.max(0, Math.min(rect.height, clientY - rect.top))
      }
    }
    if (this.lastCardRect) {
      return {
        x: Math.max(
          0,
          Math.min(this.lastViewportSize.width, clientX - this.lastCardRect.left)
        ),
        y: Math.max(
          0,
          Math.min(this.lastViewportSize.height, clientY - this.lastCardRect.top)
        )
      }
    }
    return {
      x: this.lastViewportSize.width / 2,
      y: this.lastViewportSize.height / 2
    }
  }

  public isPointInsideCard(clientX: number, clientY: number): boolean {
    if (!this.cardElement) return false
    const rect = this.cardElement.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      )
    }
    if (!this.lastCardRect) return false
    const totalH =
      this.lastCardRect.height +
      (this.footerVisible ? FOOTER_ESTIMATED_HEIGHT : 0)
    return (
      clientX >= this.lastCardRect.left &&
      clientX <= this.lastCardRect.left + this.lastCardRect.width &&
      clientY >= this.lastCardRect.top &&
      clientY <= this.lastCardRect.top + totalH
    )
  }

  public isPointInsideViewport(clientX: number, clientY: number): boolean {
    if (!this.viewportElement) return false
    const rect = this.viewportElement.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      )
    }
    if (!this.lastCardRect) return false
    return (
      clientX >= this.lastCardRect.left &&
      clientX <= this.lastCardRect.left + this.lastCardRect.width &&
      clientY >= this.lastCardRect.top &&
      clientY <= this.lastCardRect.top + this.lastCardRect.height
    )
  }

  public show(
    naturalWidth: number,
    naturalHeight: number,
    pointerX: number,
    pointerY: number,
    targetEl: HTMLElement,
    config: ImageHoverPreviewConfig
  ): void {
    if (
      !this.cardElement ||
      !this.viewportElement ||
      !this.previewImg ||
      !this.footerElement ||
      !this.dimensionsBadge
    ) {
      return
    }

    const showDim = Boolean(config.showDimensions)
    this.footerVisible = showDim
    if (showDim) {
      this.dimensionsBadge.textContent = `${naturalWidth} × ${naturalHeight}`
      this.dimensionsBadge.style.display = "block"
    } else {
      this.dimensionsBadge.textContent = ""
      this.dimensionsBadge.style.display = "none"
    }
    this.syncFooterVisibility()

    const cardRect = this.positionCard(
      naturalWidth,
      naturalHeight,
      pointerX,
      pointerY,
      config
    )

    const configuredAnimation =
      config.animation ?? DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG.animation
    this.cardElement.dataset.animation = configuredAnimation
    this.cardElement.classList.add("ihp-visible")

    if (
      configuredAnimation === "morph" &&
      (!cardRect || !this.playMorphAnimation(this.cardElement, targetEl, cardRect))
    ) {
      this.cardElement.dataset.animation = "zoom"
    }
  }

  public setPinned(pinned: boolean): void {
    this.pinned = pinned
    if (!this.cardElement) return
    this.cardElement.classList.toggle("ihp-pinned", pinned)
    this.syncFooterVisibility()
  }

  public setDragging(dragging: boolean): void {
    if (!this.cardElement) return
    if (dragging) {
      this.cardElement.dataset.dragging = "true"
    } else {
      delete this.cardElement.dataset.dragging
    }
  }

  public applyZoomPan(state: ZoomPanState): void {
    if (!this.previewImg || !this.cardElement || !this.zoomBadge) return
    const isZoomed = state.scale > 1.001
    if (isZoomed) {
      this.previewImg.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`
      this.cardElement.dataset.zoomed = "true"
      this.zoomBadge.textContent = `${Math.round(state.scale * 100)}%`
      this.zoomBadge.classList.add("ihp-zoom-visible")
    } else {
      this.previewImg.style.transform = ""
      delete this.cardElement.dataset.zoomed
      this.zoomBadge.textContent = ""
      this.zoomBadge.classList.remove("ihp-zoom-visible")
    }
  }

  public hide(): void {
    this.activeAnimation?.cancel()
    this.activeAnimation = null
    this.pinned = false
    this.footerVisible = false
    this.lastCardRect = null
    this.lastViewportSize = { width: 0, height: 0 }

    if (this.cardElement) {
      this.cardElement.classList.remove("ihp-visible", "ihp-pinned")
      delete this.cardElement.dataset.zoomed
      delete this.cardElement.dataset.dragging
    }
    if (this.footerElement) {
      this.footerElement.classList.remove("ihp-footer-visible")
    }
    if (this.zoomBadge) {
      this.zoomBadge.textContent = ""
      this.zoomBadge.classList.remove("ihp-zoom-visible")
    }
    if (this.previewImg) {
      this.previewImg.onload = null
      this.previewImg.onerror = null
      this.previewImg.style.transform = ""
      this.previewImg.removeAttribute("src")
    }
  }

  public destroy(): void {
    this.hide()
    if (this.hostElement && this.hostElement.parentNode) {
      this.hostElement.parentNode.removeChild(this.hostElement)
    }
    this.hostElement = null
    this.shadowRoot = null
    this.cardElement = null
    this.viewportElement = null
    this.previewImg = null
    this.footerElement = null
    this.pinButton = null
    this.zoomBadge = null
    this.dimensionsBadge = null
  }

  private syncFooterVisibility(): void {
    if (!this.footerElement) return
    const shouldShow = this.pinned || this.footerVisible
    this.footerElement.classList.toggle("ihp-footer-visible", shouldShow)
  }

  private positionCard(
    naturalWidth: number,
    naturalHeight: number,
    pointerX: number,
    pointerY: number,
    config: ImageHoverPreviewConfig
  ): CardRect | null {
    if (!this.cardElement || !this.previewImg || !this.viewportElement) {
      return null
    }

    const footerReserved = this.footerVisible ? FOOTER_ESTIMATED_HEIGHT : 0
    const maxPercent =
      Math.max(30, Math.min(90, config.maxSizePercent || 65)) / 100
    const maxW = Math.floor(window.innerWidth * maxPercent)
    const maxH = Math.max(
      80,
      Math.floor(window.innerHeight * maxPercent) - footerReserved
    )

    const scale = Math.min(1, maxW / naturalWidth, maxH / naturalHeight)
    const displayW = Math.max(80, Math.round(naturalWidth * scale))
    const displayH = Math.max(80, Math.round(naturalHeight * scale))

    this.viewportElement.style.width = `${displayW}px`
    this.viewportElement.style.height = `${displayH}px`
    this.previewImg.style.width = `${displayW}px`
    this.previewImg.style.height = `${displayH}px`
    this.lastViewportSize = { width: displayW, height: displayH }

    const gap = 16
    let left = pointerX + gap
    if (left + displayW + 12 > window.innerWidth) {
      left = Math.max(12, pointerX - displayW - gap)
    }

    const totalH = displayH + footerReserved
    let top = pointerY - totalH / 2
    top = Math.max(12, Math.min(window.innerHeight - totalH - 12, top))

    this.cardElement.style.left = `${left}px`
    this.cardElement.style.top = `${top}px`

    this.lastCardRect = { left, top, width: displayW, height: displayH }
    return this.lastCardRect
  }

  private playMorphAnimation(
    card: HTMLElement,
    targetEl: HTMLElement,
    cardRect: CardRect
  ): boolean {
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion || typeof card.animate !== "function") {
      return false
    }
    if (!(targetEl instanceof HTMLImageElement)) {
      return false
    }

    const sourceRect = targetEl.getBoundingClientRect()
    if (sourceRect.width <= 0 || sourceRect.height <= 0) {
      return false
    }

    const dx =
      sourceRect.left +
      sourceRect.width / 2 -
      (cardRect.left + cardRect.width / 2)
    const dy =
      sourceRect.top +
      sourceRect.height / 2 -
      (cardRect.top + cardRect.height / 2)
    const startScale = Math.max(
      0.2,
      Math.min(
        1,
        sourceRect.width / cardRect.width,
        sourceRect.height / cardRect.height
      )
    )

    this.activeAnimation?.cancel()
    this.activeAnimation = card.animate(
      [
        {
          opacity: 0.45,
          transform: `translate(${dx}px, ${dy}px) scale(${startScale})`
        },
        {
          opacity: 1,
          transform: "translate(0px, 0px) scale(1)"
        }
      ],
      {
        duration: 200,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both"
      }
    )

    return true
  }
}
