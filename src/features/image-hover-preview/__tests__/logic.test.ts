import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG } from "~core/types"
import { activate, deactivate } from "../logic"

describe("image-hover-preview content logic", () => {
  let capturedShadowRoot: ShadowRoot | null = null

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    capturedShadowRoot = null
    document.body.innerHTML = ""

    const originalAttachShadow = Element.prototype.attachShadow
    vi.spyOn(Element.prototype, "attachShadow").mockImplementation(function (
      this: Element,
      init: ShadowRootInit
    ) {
      const root = originalAttachShadow.call(this, init)
      capturedShadowRoot = root
      return root
    })
  })

  afterEach(() => {
    deactivate()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it("shows preview card with dimensions badge after hover delay on thumbnail <img>", () => {
    document.body.innerHTML = `<img id="thumb" src="https://example.com/photo.jpg" />`
    const thumb = document.getElementById("thumb") as HTMLImageElement
    thumb.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 20, left: 20 }) as DOMRect

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      delayMs: 200,
      showDimensions: true
    })

    thumb.dispatchEvent(
      new MouseEvent("mouseover", {
        bubbles: true,
        shiftKey: true,
        clientX: 50,
        clientY: 50
      })
    )

    // Not shown before delay
    expect(document.getElementById("browse-assist-image-preview-host")).toBeNull()

    vi.advanceTimersByTime(200)

    expect(
      document.getElementById("browse-assist-image-preview-host")
    ).not.toBeNull()
    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    const card = capturedShadowRoot!.querySelector(".ihp-card")!
    const badge = capturedShadowRoot!.querySelector(".ihp-badge")!

    expect(previewImg.src).toBe("https://example.com/photo.jpg")

    // Simulate image load with larger natural size
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 1200,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 800,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    expect(card.classList.contains("ihp-visible")).toBe(true)
    expect(badge.textContent).toBe("1200 × 800")
  })

  it("respects triggerModifier and previews image links when enabled", () => {
    document.body.innerHTML = `<a id="imglink" href="https://example.com/wall.webp">Wallpaper</a>`
    const link = document.getElementById("imglink")!

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      triggerModifier: "shift",
      delayMs: 0,
      previewImageLinks: true
    })

    // Without Shift: should not trigger
    link.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: false })
    )
    expect(document.getElementById("browse-assist-image-preview-host")).toBeNull()

    // With Shift: triggers immediately (delayMs: 0)
    link.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: true })
    )
    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    expect(previewImg.src).toBe("https://example.com/wall.webp")

    // Scroll hides preview
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 800,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 600,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))
    const card = capturedShadowRoot!.querySelector(".ihp-card")!
    expect(card.classList.contains("ihp-visible")).toBe(true)

    window.dispatchEvent(new Event("scroll"))
    expect(card.classList.contains("ihp-visible")).toBe(false)
  })

  it("triggers preview when pressing modifier key while already hovering and hides on keyup", () => {
    document.body.innerHTML = `<img id="thumb" src="https://example.com/pic.png" />`
    const thumb = document.getElementById("thumb") as HTMLImageElement
    thumb.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 20, left: 20 }) as DOMRect

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      triggerModifier: "shift",
      delayMs: 0
    })

    // Hover without Shift first: no preview
    thumb.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: false })
    )
    expect(document.getElementById("browse-assist-image-preview-host")).toBeNull()

    // Press Shift while cursor is already on the image
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Shift", shiftKey: true, bubbles: true })
    )
    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 1000,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 800,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    const card = capturedShadowRoot!.querySelector(".ihp-card")!
    expect(card.classList.contains("ihp-visible")).toBe(true)

    // Release Shift: hides preview
    window.dispatchEvent(
      new KeyboardEvent("keyup", { key: "Shift", shiftKey: false, bubbles: true })
    )
    expect(card.classList.contains("ihp-visible")).toBe(false)
  })

  it("applies configured entrance animation to the preview card", () => {
    document.body.innerHTML = `<img id="thumb" src="https://example.com/anim.jpg" />`
    const thumb = document.getElementById("thumb") as HTMLImageElement
    thumb.getBoundingClientRect = () =>
      ({ width: 80, height: 80, top: 10, left: 10 }) as DOMRect

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      delayMs: 0,
      animation: "slide"
    })

    thumb.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: true })
    )

    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 600,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 400,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    const card = capturedShadowRoot!.querySelector(".ihp-card") as HTMLElement
    const style = capturedShadowRoot!.querySelector('style:not([data-ba-base="true"])')!
    expect(card.classList.contains("ihp-visible")).toBe(true)
    expect(card.dataset.animation).toBe("slide")
    expect(style.textContent).toContain("@keyframes ihp-zoom-in")
    expect(style.textContent).toContain("@keyframes ihp-fade-in")
    expect(style.textContent).toContain("@keyframes ihp-slide-in")
    expect(style.textContent).toContain("prefers-reduced-motion: reduce")
  })

  it("plays FLIP morph animation for <img> targets and falls back to zoom for links", () => {
    document.body.innerHTML = `
      <img id="thumb" src="https://example.com/morph.jpg" />
      <a id="imglink" href="https://example.com/link.jpg">Image Link</a>
    `
    const thumb = document.getElementById("thumb") as HTMLImageElement
    thumb.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 40, left: 40 }) as DOMRect
    const link = document.getElementById("imglink")!

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      delayMs: 0,
      animation: "morph"
    })

    // 1) Hover <img>: invokes card.animate() with FLIP transform keyframes
    thumb.dispatchEvent(
      new MouseEvent("mouseover", {
        bubbles: true,
        shiftKey: true,
        clientX: 90,
        clientY: 80
      })
    )

    const card = capturedShadowRoot!.querySelector(".ihp-card") as HTMLElement
    const animateSpy = vi.fn().mockReturnValue({ cancel: vi.fn() })
    card.animate = animateSpy

    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 800,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 600,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    expect(card.dataset.animation).toBe("morph")
    expect(animateSpy).toHaveBeenCalledTimes(1)
    const [keyframes] = animateSpy.mock.calls[0]
    expect(keyframes[0].transform).toContain("translate(")
    expect(keyframes[0].transform).toContain("scale(")
    expect(keyframes[1].transform).toBe("translate(0px, 0px) scale(1)")

    // 2) Hover <a> text link: falls back to zoom
    link.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: true })
    )
    previewImg.onload?.(new Event("load"))
    expect(card.dataset.animation).toBe("zoom")
    expect(animateSpy).toHaveBeenCalledTimes(1)
  })

  it("escalates to pinned mode on first wheel without zooming, then supports zoom/pan and stays open on hover/scroll/keyup", () => {
    document.body.innerHTML = `
      <img id="thumb1" src="https://example.com/one.jpg" />
      <img id="thumb2" src="https://example.com/two.jpg" />
    `
    const thumb1 = document.getElementById("thumb1") as HTMLImageElement
    const thumb2 = document.getElementById("thumb2") as HTMLImageElement
    thumb1.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 20, left: 20 }) as DOMRect
    thumb2.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 200, left: 20 }) as DOMRect

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      triggerModifier: "shift",
      delayMs: 0,
      enableScrollPin: true
    })

    // Show preview for thumb1
    thumb1.dispatchEvent(
      new MouseEvent("mouseover", {
        bubbles: true,
        shiftKey: true,
        clientX: 50,
        clientY: 50
      })
    )

    const card = capturedShadowRoot!.querySelector(".ihp-card") as HTMLElement
    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    const zoomBadge = capturedShadowRoot!.querySelector(
      ".ihp-zoom-badge"
    ) as HTMLElement

    Object.defineProperty(previewImg, "naturalWidth", {
      value: 800,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 600,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    // 1st wheel triggers Pinned mode WITHOUT zooming
    const firstWheel = new WheelEvent("wheel", {
      deltaY: -100,
      shiftKey: true,
      clientX: 50,
      clientY: 50,
      bubbles: true,
      cancelable: true
    })
    window.dispatchEvent(firstWheel)
    expect(firstWheel.defaultPrevented).toBe(true)
    expect(card.classList.contains("ihp-pinned")).toBe(true)
    expect(zoomBadge.classList.contains("ihp-zoom-visible")).toBe(false)

    // Releasing Shift, hovering another image, or scrolling page must NOT hide pinned panel
    window.dispatchEvent(
      new KeyboardEvent("keyup", { key: "Shift", shiftKey: false, bubbles: true })
    )
    thumb1.dispatchEvent(
      new MouseEvent("mouseout", { bubbles: true, relatedTarget: thumb2 })
    )
    thumb2.dispatchEvent(
      new MouseEvent("mouseover", { bubbles: true, shiftKey: true })
    )
    window.dispatchEvent(new Event("scroll"))
    expect(card.classList.contains("ihp-visible")).toBe(true)
    expect(previewImg.src).toBe("https://example.com/one.jpg")

    // Advance past pin cooldown, then scroll inside viewport to zoom in
    vi.advanceTimersByTime(200)
    const cardLeft = parseFloat(card.style.left)
    const cardTop = parseFloat(card.style.top)
    const zoomWheel = new WheelEvent("wheel", {
      deltaY: -100,
      clientX: cardLeft + 50,
      clientY: cardTop + 50,
      bubbles: true,
      cancelable: true
    })
    window.dispatchEvent(zoomWheel)
    expect(zoomWheel.defaultPrevented).toBe(true)
    expect(card.dataset.zoomed).toBe("true")
    expect(zoomBadge.textContent).toBe("118%")

    // Click inside card does NOT close pinned panel
    window.dispatchEvent(
      new MouseEvent("mousedown", {
        button: 0,
        clientX: cardLeft + 20,
        clientY: cardTop + 20,
        bubbles: true
      })
    )
    expect(card.classList.contains("ihp-visible")).toBe(true)

    // Pressing Shift again (after having released it) closes pinned panel
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Shift",
        shiftKey: true,
        bubbles: true,
        cancelable: true
      })
    )
    expect(card.classList.contains("ihp-visible")).toBe(false)
    expect(card.classList.contains("ihp-pinned")).toBe(false)
  })

  it("closes pinned panel when clicking outside or pressing Escape, and respects enableScrollPin=false", () => {
    document.body.innerHTML = `<img id="thumb" src="https://example.com/close.jpg" />`
    const thumb = document.getElementById("thumb") as HTMLImageElement
    thumb.getBoundingClientRect = () =>
      ({ width: 100, height: 80, top: 20, left: 20 }) as DOMRect

    activate({
      ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
      triggerModifier: "shift",
      delayMs: 0,
      enableScrollPin: true
    })

    thumb.dispatchEvent(
      new MouseEvent("mouseover", {
        bubbles: true,
        shiftKey: true,
        clientX: 40,
        clientY: 40
      })
    )
    const card = capturedShadowRoot!.querySelector(".ihp-card") as HTMLElement
    const previewImg = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    Object.defineProperty(previewImg, "naturalWidth", {
      value: 800,
      configurable: true
    })
    Object.defineProperty(previewImg, "naturalHeight", {
      value: 600,
      configurable: true
    })
    previewImg.onload?.(new Event("load"))

    window.dispatchEvent(
      new WheelEvent("wheel", {
        deltaY: -100,
        shiftKey: true,
        bubbles: true,
        cancelable: true
      })
    )
    expect(card.classList.contains("ihp-pinned")).toBe(true)

    // Outside click closes pinned panel
    window.dispatchEvent(
      new MouseEvent("mousedown", {
        button: 0,
        clientX: 0,
        clientY: 0,
        bubbles: true
      })
    )
    expect(card.classList.contains("ihp-visible")).toBe(false)

    // Re-open with enableScrollPin: false -> wheel should NOT pin
    deactivate()
    activate(
      {
        ...DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
        triggerModifier: "shift",
        delayMs: 0,
        enableScrollPin: false
      },
      "light"
    )
    thumb.dispatchEvent(
      new MouseEvent("mouseover", {
        bubbles: true,
        shiftKey: true,
        clientX: 40,
        clientY: 40
      })
    )
    const card2 = capturedShadowRoot!.querySelector(".ihp-card") as HTMLElement
    const previewImg2 = capturedShadowRoot!.querySelector(
      ".ihp-img"
    ) as HTMLImageElement
    Object.defineProperty(previewImg2, "naturalWidth", {
      value: 800,
      configurable: true
    })
    Object.defineProperty(previewImg2, "naturalHeight", {
      value: 600,
      configurable: true
    })
    previewImg2.onload?.(new Event("load"))
    expect(card2.dataset.theme).toBe("light")
    const unpinnedWheel = new WheelEvent("wheel", {
      deltaY: -100,
      shiftKey: true,
      bubbles: true,
      cancelable: true
    })
    window.dispatchEvent(unpinnedWheel)
    expect(unpinnedWheel.defaultPrevented).toBe(false)
    expect(card2.classList.contains("ihp-pinned")).toBe(false)
  })
})
