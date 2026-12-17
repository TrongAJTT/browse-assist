/**
 * Single-slot Return Memory controller for Quick Scroll Buttons.
 * Remembers the user's scroll position when jumping to top or bottom
 * and restores it on a follow-up click within the memory window.
 */

import { t } from "~core/i18n"
import { DOWN_ARROW_SVG, RETURN_SVG, UP_ARROW_SVG } from "./styles"

export type ReturnMemoryTarget = "top" | "bottom"

interface ReturnMemorySlot {
  scrollY: number
  target: ReturnMemoryTarget
}

export interface ReturnMemoryController {
  getActiveTarget: () => ReturnMemoryTarget | null
  tryConsumeReturn: (target: ReturnMemoryTarget) => number | null
  savePosition: (target: ReturnMemoryTarget, scrollY: number) => void
  reset: () => void
  destroy: () => void
}

const MEMORY_TIMEOUT_MS = 6000

/**
 * Creates a Return Memory controller bound to the Quick Scroll top/bottom buttons.
 */
export function createReturnMemoryController(
  btnTop: HTMLButtonElement,
  btnBottom: HTMLButtonElement
): ReturnMemoryController {
  let slot: ReturnMemorySlot | null = null
  let timerId: ReturnType<typeof setTimeout> | null = null

  const clearTimer = (): void => {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
  }

  const reset = (): void => {
    slot = null
    clearTimer()
    btnTop.title = t("features.quickScroll.logic.scrollToTop")
    btnTop.innerHTML = UP_ARROW_SVG
    btnBottom.title = t("features.quickScroll.logic.scrollToBottom")
    btnBottom.innerHTML = DOWN_ARROW_SVG
  }

  const tryConsumeReturn = (target: ReturnMemoryTarget): number | null => {
    if (!slot || slot.target !== target) return null
    if (target === "top" && slot.scrollY <= 0) return null
    if (target === "bottom" && slot.scrollY < 0) return null
    const savedY = slot.scrollY
    reset()
    return savedY
  }

  const savePosition = (target: ReturnMemoryTarget, scrollY: number): void => {
    reset()
    slot = { scrollY, target }
    const targetBtn = target === "top" ? btnTop : btnBottom
    targetBtn.title = t("features.quickScroll.logic.returnToPrevious")
    targetBtn.innerHTML = RETURN_SVG

    timerId = setTimeout(() => {
      reset()
    }, MEMORY_TIMEOUT_MS)
  }

  return {
    getActiveTarget: () => slot?.target ?? null,
    tryConsumeReturn,
    savePosition,
    reset,
    destroy: () => {
      slot = null
      clearTimer()
    }
  }
}
