/**
 * Super Drag - Geometry, Direction Detection & Action Resolution
 */

import type { SuperDragAction, SuperDragConfig } from "~core/types"
import {
  RADIAL_CENTER,
  RADIAL_GAP_DEGREES,
  RADIAL_OUTER_RADIUS,
  RADIAL_SECTOR_INNER_RADIUS
} from "./constants"
import type { DragDirection, DragTargetType } from "./types"

/**
 * Creates SVG path for an annular sector (pie slice/donut wedge).
 */
export function createAnnularSectorPath(
  cx: number,
  cy: number,
  r: number,
  R: number,
  startDeg: number,
  endDeg: number,
  gapDeg = RADIAL_GAP_DEGREES
): string {
  const toRad = Math.PI / 180
  const a1 = (startDeg + gapDeg) * toRad
  const a2 = (endDeg - gapDeg) * toRad

  const p1x = cx + r * Math.cos(a1)
  const p1y = cy + r * Math.sin(a1)

  const p2x = cx + R * Math.cos(a1)
  const p2y = cy + R * Math.sin(a1)

  const p3x = cx + R * Math.cos(a2)
  const p3y = cy + R * Math.sin(a2)

  const p4x = cx + r * Math.cos(a2)
  const p4y = cy + r * Math.sin(a2)

  return `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} L ${p2x.toFixed(2)} ${p2y.toFixed(2)} A ${R} ${R} 0 0 1 ${p3x.toFixed(2)} ${p3y.toFixed(2)} L ${p4x.toFixed(2)} ${p4y.toFixed(2)} A ${r} ${r} 0 0 0 ${p1x.toFixed(2)} ${p1y.toFixed(2)} Z`
}

export const RADIAL_PATHS: Record<DragDirection, string> = {
  up: createAnnularSectorPath(
    RADIAL_CENTER,
    RADIAL_CENTER,
    RADIAL_SECTOR_INNER_RADIUS,
    RADIAL_OUTER_RADIUS,
    -135,
    -45,
    RADIAL_GAP_DEGREES
  ),
  right: createAnnularSectorPath(
    RADIAL_CENTER,
    RADIAL_CENTER,
    RADIAL_SECTOR_INNER_RADIUS,
    RADIAL_OUTER_RADIUS,
    -45,
    45,
    RADIAL_GAP_DEGREES
  ),
  down: createAnnularSectorPath(
    RADIAL_CENTER,
    RADIAL_CENTER,
    RADIAL_SECTOR_INNER_RADIUS,
    RADIAL_OUTER_RADIUS,
    45,
    135,
    RADIAL_GAP_DEGREES
  ),
  left: createAnnularSectorPath(
    RADIAL_CENTER,
    RADIAL_CENTER,
    RADIAL_SECTOR_INNER_RADIUS,
    RADIAL_OUTER_RADIUS,
    135,
    225,
    RADIAL_GAP_DEGREES
  )
}

export const RADIAL_ICON_CENTERS: Record<
  DragDirection,
  { x: number; y: number }
> = {
  up: { x: RADIAL_CENTER, y: RADIAL_CENTER - 75 },
  right: { x: RADIAL_CENTER + 75, y: RADIAL_CENTER },
  down: { x: RADIAL_CENTER, y: RADIAL_CENTER + 75 },
  left: { x: RADIAL_CENTER - 75, y: RADIAL_CENTER }
}

/**
 * Determines primary drag direction based on axis dominance.
 */
export function getDragDirection(deltaX: number, deltaY: number): DragDirection {
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return deltaX > 0 ? "right" : "left"
  }
  return deltaY > 0 ? "down" : "up"
}

/**
 * Determines radial sector direction from displacement vector using atan2 quadrants.
 */
export function getRadialDirection(
  deltaX: number,
  deltaY: number
): DragDirection {
  const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
  if (angle >= -135 && angle < -45) {
    return "up"
  }
  if (angle >= -45 && angle < 45) {
    return "right"
  }
  if (angle >= 45 && angle < 135) {
    return "down"
  }
  return "left"
}

/**
 * Retrieves configured action for current target type and direction.
 */
export function getTargetAction(
  config: SuperDragConfig,
  targetType: DragTargetType,
  direction: DragDirection
): SuperDragAction {
  if (targetType === "text") {
    return config.textActions?.[direction] ?? "open_bg_tab"
  }
  if (targetType === "link") {
    return config.linkActions?.[direction] ?? "open_bg_tab"
  }
  return config.imageActions?.[direction] ?? "open_bg_tab"
}
