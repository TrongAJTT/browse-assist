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

/**
 * Heuristic check for an existing visible fixed/sticky scroll-to-top button on the page.
 */
export function hasNativeScrollButton(): boolean {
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
        return true
      }
    }
  } catch {
    // Ignore selector errors on malformed DOMs
  }
  return false
}
