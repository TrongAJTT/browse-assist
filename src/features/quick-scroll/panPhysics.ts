/**
 * Pure mathematical model for Quick Scroll Hold-to-Pan Autoscroll.
 * Decoupled from DOM/window APIs for deterministic unit testing.
 */

export const PAN_HOLD_THRESHOLD_MS = 200
export const PAN_DRAG_THRESHOLD_PX = 5
export const PAN_DEADZONE_PX = 8
export const PAN_MIN_RANGE_PX = 40
export const PAN_MAX_RANGE_PX = 160
export const PAN_VIEWPORT_MARGIN_PX = 12
export const PAN_MIN_SPEED_PX_PER_SEC = 140
export const PAN_MAX_SPEED_PX_PER_SEC = 4800
export const PAN_COAST_DECAY_RATE = 7.5
export const PAN_STOP_VELOCITY_PX_PER_SEC = 18

export interface PanMetrics {
  originY: number
  upRange: number
  downRange: number
}

export interface PanSample {
  direction: -1 | 0 | 1
  intensity: number
  velocityPxPerSec: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Computes the vertical pan origin and independent up/down drag ranges
 * so buttons anchored near top or bottom edges still reach full speed.
 */
export function computePanMetrics(
  containerRect: { top: number; height: number },
  viewportHeight: number
): PanMetrics {
  const originY = containerRect.top + containerRect.height / 2
  const upClearance = originY - PAN_VIEWPORT_MARGIN_PX
  const downClearance = viewportHeight - originY - PAN_VIEWPORT_MARGIN_PX

  return {
    originY,
    upRange: clamp(upClearance, PAN_MIN_RANGE_PX, PAN_MAX_RANGE_PX),
    downRange: clamp(downClearance, PAN_MIN_RANGE_PX, PAN_MAX_RANGE_PX)
  }
}

/**
 * Maps vertical pointer offset from originY to direction, normalized intensity [0, 1],
 * and continuous scroll velocity (px/s) using a non-linear acceleration curve.
 */
export function computePanSample(
  deltaY: number,
  metrics: PanMetrics
): PanSample {
  const absDelta = Math.abs(deltaY)
  if (absDelta <= PAN_DEADZONE_PX) {
    return {
      direction: 0,
      intensity: 0,
      velocityPxPerSec: 0
    }
  }

  const direction: -1 | 1 = deltaY < 0 ? -1 : 1
  const range = direction < 0 ? metrics.upRange : metrics.downRange
  const effectiveRange = Math.max(1, range - PAN_DEADZONE_PX)
  const normalized = clamp((absDelta - PAN_DEADZONE_PX) / effectiveRange, 0, 1)
  const curved = 0.12 * normalized + 0.88 * Math.pow(normalized, 2.1)
  const speed =
    PAN_MIN_SPEED_PX_PER_SEC +
    (PAN_MAX_SPEED_PX_PER_SEC - PAN_MIN_SPEED_PX_PER_SEC) * curved

  return {
    direction,
    intensity: normalized,
    velocityPxPerSec: direction * speed
  }
}

/**
 * Applies frame-rate-independent exponential friction to coasting velocity.
 */
export function stepCoastVelocity(
  velocityPxPerSec: number,
  dtSec: number
): number {
  if (dtSec <= 0) return velocityPxPerSec
  const next = velocityPxPerSec * Math.exp(-PAN_COAST_DECAY_RATE * dtSec)
  return Math.abs(next) < PAN_STOP_VELOCITY_PX_PER_SEC ? 0 : next
}
