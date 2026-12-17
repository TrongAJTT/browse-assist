/**
 * Super Drag - Indicator Facade
 * Coordinates Floating Badge & Radial Pie Menu indicators inside Shadow DOM.
 */

import {
  destroyBadgeIndicator,
  hideBadgeIndicator,
  updateBadgeIndicator
} from "./indicator/badge"
import { getActionDisplay, getRadialActionGlyph, ICONS } from "./indicator/display"
import { destroySuperDragShadow } from "./indicator/host"
import {
  destroyRadialIndicator,
  getCurrentRadialDirection,
  hideRadialIndicator,
  updateRadialIndicator
} from "./indicator/radial"

export {
  ICONS,
  getActionDisplay,
  getRadialActionGlyph,
  getCurrentRadialDirection,
  updateBadgeIndicator,
  updateRadialIndicator
}

/**
 * Hides all active drag indicators (badge and radial).
 */
export function hideIndicator(immediately = false): void {
  hideBadgeIndicator(immediately)
  hideRadialIndicator(immediately)
}

/**
 * Removes Shadow DOM host and clears all pending indicator timers.
 */
export function destroyIndicator(): void {
  destroySuperDragShadow()
  destroyBadgeIndicator()
  destroyRadialIndicator()
}
