/**
 * Super Drag - DOM Target Extraction & Editable Element Guards
 */

import { extractAnchorText } from "~core/linkUtils"
import type { SuperDragConfig } from "~core/types"
import type { DragSession } from "./types"
import { extractUrlFromText } from "./urlDetect"

const NAVIGABLE_PROTOCOLS = new Set(["http:", "https:", "file:", "ftp:"])
const IMAGE_URL_PREFIXES = ["http://", "https://", "data:", "blob:"]

/**
 * Resolves an EventTarget (including Text nodes) to its nearest HTMLElement.
 */
export function toElement(target: EventTarget | null): HTMLElement | null {
  if (!target) return null
  if (target instanceof HTMLElement) return target
  if (target instanceof Node && target.parentElement) {
    return target.parentElement
  }
  return null
}

/**
 * Checks if target is an editable form element or contentEditable region
 * where native drag-and-drop must not be hijacked.
 */
export function isEditableElement(target: EventTarget | null): boolean {
  const el = toElement(target)
  if (!el) return false

  const tagName = el.tagName.toUpperCase()
  if (tagName === "INPUT" || tagName === "TEXTAREA") return true
  if (el.isContentEditable) return true
  if (el.closest("[contenteditable='true'], [contenteditable='']")) return true

  return false
}

/**
 * Verifies that a link URL uses a navigable protocol (blocks javascript:, mailto:, tel:, etc.).
 */
export function isNavigableUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return NAVIGABLE_PROTOCOLS.has(parsed.protocol)
  } catch {
    return false
  }
}

/**
 * Extracts drag target metadata (image, hyperlink, or selected text) from dragstart.
 */
export function extractDragTarget(
  target: EventTarget | null,
  config: SuperDragConfig
): Omit<DragSession, "startX" | "startY"> | null {
  const targetEl = toElement(target)

  // 1. Direct image element drag (avoid querySelector("img") so linked text/containers aren't misclassified)
  if (config.openImages && targetEl instanceof HTMLImageElement) {
    const imgSrc = targetEl.currentSrc || targetEl.src
    if (
      imgSrc &&
      IMAGE_URL_PREFIXES.some((prefix) => imgSrc.startsWith(prefix))
    ) {
      return {
        type: "image",
        payload: imgSrc
      }
    }
  }

  // 2. Hyperlink element drag
  const anchor = targetEl?.closest?.("a")
  if (config.openHyperlinks && anchor?.href && isNavigableUrl(anchor.href)) {
    return {
      type: "link",
      payload: anchor.href,
      extraText: extractAnchorText(anchor, anchor.href)
    }
  }

  // 3. Highlighted text drag (with optional Text-as-URL detection)
  if (config.searchSelectedText) {
    const selectedText = window.getSelection()?.toString().trim()
    if (selectedText) {
      const resolvedUrl = extractUrlFromText(selectedText) ?? undefined
      return {
        type: "text",
        payload: selectedText,
        resolvedUrl
      }
    }
  }

  return null
}
