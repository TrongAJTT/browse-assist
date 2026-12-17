/**
 * Quick Scroll - Native Scroll-to-Top Button Heuristic Detection
 */

export const NATIVE_SCROLL_BTN_SELECTOR = [
  '[id*="back-to-top" i]',
  '[id*="scroll-top" i]',
  '[id*="scrolltop" i]',
  '[id*="to-top" i]',
  '[id*="gotop" i]',
  '[class*="back-to-top" i]',
  '[class*="scroll-top" i]',
  '[class*="scrolltop" i]',
  '[class*="to-top" i]',
  '[class*="gotop" i]',
  '[aria-label*="back to top" i]',
  '[aria-label*="scroll to top" i]',
  '[title*="back to top" i]',
  '[title*="scroll to top" i]'
].join(", ")

const NATIVE_DETECT_CACHE_TTL_MS = 2500
let hasCachedResult = false
let cachedNativeButtonResult = false
let cachedAt = 0

/**
 * Clears the cached native scroll-to-top button detection result.
 */
export function resetNativeScrollButtonCache(): void {
  hasCachedResult = false
  cachedNativeButtonResult = false
  cachedAt = 0
}

/**
 * Heuristic check for an existing visible fixed/sticky scroll-to-top button on the page.
 * Results are cached for a short TTL so scroll frame updates avoid repeated full-DOM selector scans.
 */
export function hasNativeScrollButton(): boolean {
  const now = Date.now()
  if (hasCachedResult && now - cachedAt < NATIVE_DETECT_CACHE_TTL_MS) {
    return cachedNativeButtonResult
  }

  let detected = false
  try {
    const candidates = document.querySelectorAll(NATIVE_SCROLL_BTN_SELECTOR)
    for (const el of Array.from(candidates)) {
      if (el.id === "browse-assist-quick-scroll-host") continue
      const style = window.getComputedStyle(el)
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        parseFloat(style.opacity || "1") === 0
      ) {
        continue
      }
      if (style.position !== "fixed" && style.position !== "sticky") {
        continue
      }
      const rect = el.getBoundingClientRect()
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.width <= 120 &&
        rect.height <= 120
      ) {
        detected = true
        break
      }
    }
  } catch {
    // Ignore selector errors on malformed DOMs
  }

  hasCachedResult = true
  cachedNativeButtonResult = detected
  cachedAt = now
  return detected
}
