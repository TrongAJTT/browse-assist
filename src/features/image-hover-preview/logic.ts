/**
 * Image Hover Preview - Content Script Logic
 * Displays a floating Shadow DOM preview card when hovering over thumbnails or image links.
 * Supports Scroll-to-Pin escalation with cursor-centered zoom and drag-to-pan.
 */

import { detectPageTheme } from "~core/themeDetect"
import {
  DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
  type ImageHoverPreviewConfig,
  type ThemeMode
} from "~core/types"
import {
  registerWheelSubscriber,
  unregisterWheelSubscriber
} from "~core/wheelDispatcher"
import { PreviewCardController } from "./previewCard"
import {
  createInitialZoomPanState,
  MIN_PREVIEW_ZOOM,
  panByDelta,
  ZOOM_STEP_FACTOR,
  zoomAtPoint,
  type ZoomPanState
} from "./zoomPan"

const PIN_WHEEL_COOLDOWN_MS = 180
const IMAGE_EXT_REGEX =
  /\.(png|jpe?g|webp|gif|avif|svg|bmp|ico)(\?.*)?(#.*)?$/i

let isActive = false
let currentConfig: ImageHoverPreviewConfig = {
  ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG
}
let extensionTheme: ThemeMode = "system"

let hoverTimer: number | null = null
let activeTarget: HTMLElement | null = null
let isCardVisible = false
let isPinned = false
let awaitingModifierRelease = false
let pinCooldownUntil = 0

let zoomPan: ZoomPanState = createInitialZoomPanState()
let isDragging = false
let dragLastX = 0
let dragLastY = 0

let lastPointerTarget: EventTarget | null = null
let lastPointerX = 0
let lastPointerY = 0

const card = new PreviewCardController({
  onUnpinClick: () => hidePreview(),
  onZoomResetClick: () => resetZoom(),
  onViewportMouseDown: (e) => startDragPan(e),
  onViewportDblClick: (e) => toggleDoubleClickZoom(e)
})

function resetZoom(): void {
  zoomPan = createInitialZoomPanState()
  isDragging = false
  card.setDragging(false)
  card.applyZoomPan(zoomPan)
}

function startDragPan(e: MouseEvent): void {
  if (e.button !== 0 || !isPinned || zoomPan.scale <= MIN_PREVIEW_ZOOM) return
  e.preventDefault()
  isDragging = true
  dragLastX = e.clientX
  dragLastY = e.clientY
  card.setDragging(true)
}

function toggleDoubleClickZoom(e: MouseEvent): void {
  if (!isPinned) return
  e.preventDefault()
  if (zoomPan.scale > MIN_PREVIEW_ZOOM + 0.01) {
    resetZoom()
    return
  }
  const local = card.getViewportLocalCoordinates(e.clientX, e.clientY)
  zoomPan = zoomAtPoint(
    zoomPan,
    2,
    local.x,
    local.y,
    card.getViewportSize()
  )
  card.applyZoomPan(zoomPan)
}

function isModifierSatisfied(e: MouseEvent | KeyboardEvent): boolean {
  switch (currentConfig.triggerModifier) {
    case "alt":
      return e.altKey
    case "ctrl":
      return e.ctrlKey
    case "shift":
    default:
      return e.shiftKey
  }
}

function isExactTriggerModifierKeyDown(e: KeyboardEvent): boolean {
  if (e.metaKey) return false
  switch (currentConfig.triggerModifier) {
    case "alt":
      return e.key === "Alt" && !e.ctrlKey && !e.shiftKey
    case "ctrl":
      return e.key === "Control" && !e.altKey && !e.shiftKey
    case "shift":
    default:
      return e.key === "Shift" && !e.ctrlKey && !e.altKey
  }
}

function isImageUrl(url: string): boolean {
  if (!url) return false
  if (url.startsWith("data:image/")) return true
  try {
    const parsed = new URL(url, window.location.href)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false
    }
    return IMAGE_EXT_REGEX.test(parsed.pathname)
  } catch {
    return false
  }
}

function resolvePreviewTarget(target: EventTarget | null): {
  element: HTMLElement
  src: string
} | null {
  if (!(target instanceof HTMLElement)) return null
  if (target.closest("[data-browse-assist-internal]")) return null

  const img =
    target instanceof HTMLImageElement ? target : target.closest("img")
  if (img) {
    const src = img.currentSrc || img.src
    if (!src) return null
    const rect = img.getBoundingClientRect()
    // Skip tiny icons/trackers
    if (rect.width < 24 || rect.height < 24) return null
    return { element: img, src }
  }

  if (currentConfig.previewImageLinks) {
    const anchor = target.closest("a")
    if (anchor && anchor.href && isImageUrl(anchor.href)) {
      return { element: anchor, src: anchor.href }
    }
  }

  return null
}

export function hidePreview(): void {
  if (hoverTimer !== null) {
    window.clearTimeout(hoverTimer)
    hoverTimer = null
  }
  activeTarget = null
  isCardVisible = false
  isPinned = false
  awaitingModifierRelease = false
  pinCooldownUntil = 0
  zoomPan = createInitialZoomPanState()
  isDragging = false
  card.hide()
}

function showPreviewFor(src: string, targetEl: HTMLElement): void {
  if (!isActive) return
  card.ensureMounted()
  const currentImg = card.getImageElement()
  if (!currentImg) return

  currentImg.onload = () => {
    if (!isActive || activeTarget !== targetEl) return
    const nw = currentImg.naturalWidth || 320
    const nh = currentImg.naturalHeight || 240

    // For <img> elements, skip preview if image is already displayed near or larger than natural size
    if (targetEl instanceof HTMLImageElement) {
      const rect = targetEl.getBoundingClientRect()
      if (nw <= rect.width * 1.1 && nh <= rect.height * 1.1) {
        return
      }
    }

    zoomPan = createInitialZoomPanState()
    isPinned = false
    card.setTheme(detectPageTheme(extensionTheme))
    card.setPinned(false)
    card.applyZoomPan(zoomPan)
    card.show(nw, nh, lastPointerX, lastPointerY, targetEl, currentConfig)
    isCardVisible = true
  }

  currentImg.onerror = () => {
    hidePreview()
  }

  currentImg.src = src
}

function triggerPreviewForTarget(rawTarget: EventTarget | null): void {
  if (isPinned) return
  const resolved = resolvePreviewTarget(rawTarget)
  if (!resolved) return
  if (activeTarget === resolved.element) return

  hidePreview()
  activeTarget = resolved.element

  const delay = Math.max(0, currentConfig.delayMs ?? 250)
  if (delay === 0) {
    showPreviewFor(resolved.src, resolved.element)
  } else {
    hoverTimer = window.setTimeout(() => {
      hoverTimer = null
      if (activeTarget === resolved.element) {
        showPreviewFor(resolved.src, resolved.element)
      }
    }, delay)
  }
}

function onPointerOver(e: MouseEvent): void {
  if (!isActive) return
  lastPointerX = e.clientX
  lastPointerY = e.clientY
  lastPointerTarget = e.target

  if (isPinned) return
  if (!isModifierSatisfied(e)) return
  triggerPreviewForTarget(e.target)
}

function onPointerMove(e: MouseEvent): void {
  lastPointerX = e.clientX
  lastPointerY = e.clientY
  lastPointerTarget = e.target

  if (isDragging && isPinned) {
    const dx = e.clientX - dragLastX
    const dy = e.clientY - dragLastY
    dragLastX = e.clientX
    dragLastY = e.clientY
    zoomPan = panByDelta(zoomPan, dx, dy, card.getViewportSize())
    card.applyZoomPan(zoomPan)
  }
}

function onPointerUp(): void {
  if (!isDragging) return
  isDragging = false
  card.setDragging(false)
}

function onPointerOut(e: MouseEvent): void {
  if (e.target === lastPointerTarget) {
    const related = e.relatedTarget as Node | null
    if (
      !related ||
      !(lastPointerTarget instanceof Node) ||
      !lastPointerTarget.contains(related)
    ) {
      lastPointerTarget = null
    }
  }
  if (!activeTarget || isPinned) return
  const related = e.relatedTarget as Node | null
  if (related && activeTarget.contains(related)) return
  if (e.target === activeTarget || activeTarget.contains(e.target as Node)) {
    hidePreview()
  }
}

function onGlobalScroll(): void {
  if (!activeTarget || isPinned) return
  hidePreview()
}

function onGlobalMouseDown(e: MouseEvent): void {
  if (!activeTarget) return
  if (isPinned) {
    if (card.isPointInsideCard(e.clientX, e.clientY)) {
      return
    }
    hidePreview()
    return
  }
  hidePreview()
}

function onWheelDecision(e: WheelEvent): boolean {
  if (!isActive || !isCardVisible) return false

  // 1. Escalate from Peek to Pinned Mode on first wheel (without zooming on trigger step)
  if (!isPinned) {
    if (!(currentConfig.enableScrollPin ?? true)) {
      return false
    }
    isPinned = true
    awaitingModifierRelease = isModifierSatisfied(e)
    pinCooldownUntil = Date.now() + PIN_WHEEL_COOLDOWN_MS
    card.setPinned(true)
    return true
  }

  // 2. Absorb momentum immediately after pin trigger
  if (Date.now() < pinCooldownUntil) {
    return true
  }

  // 3. Zoom centered on cursor when scrolling inside preview viewport
  if (card.isPointInsideViewport(e.clientX, e.clientY)) {
    const factor = e.deltaY < 0 ? ZOOM_STEP_FACTOR : 1 / ZOOM_STEP_FACTOR
    const local = card.getViewportLocalCoordinates(e.clientX, e.clientY)
    zoomPan = zoomAtPoint(
      zoomPan,
      zoomPan.scale * factor,
      local.x,
      local.y,
      card.getViewportSize()
    )
    card.applyZoomPan(zoomPan)
    return true
  }

  return card.isPointInsideCard(e.clientX, e.clientY)
}

function onKeyDown(e: KeyboardEvent): void {
  if (!isActive) return
  if (e.key === "Escape") {
    hidePreview()
    return
  }

  if (isPinned) {
    if (
      !e.repeat &&
      !awaitingModifierRelease &&
      isExactTriggerModifierKeyDown(e)
    ) {
      hidePreview()
      e.preventDefault()
    }
    return
  }

  if (!e.repeat && !activeTarget && isModifierSatisfied(e)) {
    const targetAtCursor =
      lastPointerTarget ||
      (typeof document.elementFromPoint === "function"
        ? document.elementFromPoint(lastPointerX, lastPointerY)
        : null)
    if (targetAtCursor) {
      triggerPreviewForTarget(targetAtCursor)
    }
  }
}

function onKeyUp(e: KeyboardEvent): void {
  if (!isActive || !activeTarget) return
  if (isPinned) {
    if (!isModifierSatisfied(e)) {
      awaitingModifierRelease = false
    }
    return
  }
  if (!isModifierSatisfied(e)) {
    hidePreview()
  }
}

export function updateImageHoverPreviewConfig(
  config?: Partial<ImageHoverPreviewConfig>,
  theme?: ThemeMode
): void {
  if (theme) {
    extensionTheme = theme
    card.setTheme(detectPageTheme(extensionTheme))
  }
  if (!config) return
  currentConfig = {
    ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
    ...currentConfig,
    ...config
  }
}

export function activate(
  config?: ImageHoverPreviewConfig,
  theme: ThemeMode = "system"
): void {
  updateImageHoverPreviewConfig(config, theme)

  if (isActive || typeof window === "undefined") return
  isActive = true

  registerWheelSubscriber({
    id: "image-hover-preview",
    priority: 150,
    handler: onWheelDecision
  })

  document.addEventListener("mouseover", onPointerOver, true)
  document.addEventListener("mousemove", onPointerMove, {
    passive: true,
    capture: true
  })
  document.addEventListener("mouseup", onPointerUp, {
    passive: true,
    capture: true
  })
  document.addEventListener("mouseout", onPointerOut, true)
  window.addEventListener("scroll", onGlobalScroll, {
    passive: true,
    capture: true
  })
  window.addEventListener("mousedown", onGlobalMouseDown, {
    passive: true,
    capture: true
  })
  window.addEventListener("keydown", onKeyDown, true)
  window.addEventListener("keyup", onKeyUp, true)
}

export function deactivate(): void {
  if (!isActive || typeof window === "undefined") return
  isActive = false

  unregisterWheelSubscriber("image-hover-preview")
  document.removeEventListener("mouseover", onPointerOver, true)
  document.removeEventListener("mousemove", onPointerMove, true)
  document.removeEventListener("mouseup", onPointerUp, true)
  document.removeEventListener("mouseout", onPointerOut, true)
  window.removeEventListener("scroll", onGlobalScroll, true)
  window.removeEventListener("mousedown", onGlobalMouseDown, true)
  window.removeEventListener("keydown", onKeyDown, true)
  window.removeEventListener("keyup", onKeyUp, true)

  hidePreview()
  card.destroy()
  lastPointerTarget = null
}
