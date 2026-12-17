/**
 * Image Hover Preview - Zoom & Pan Pure Math Utilities
 */

export const MIN_PREVIEW_ZOOM = 1
export const MAX_PREVIEW_ZOOM = 8
export const ZOOM_STEP_FACTOR = 1.18

export interface ZoomPanState {
  scale: number
  tx: number
  ty: number
}

export interface ViewportSize {
  width: number
  height: number
}

export function createInitialZoomPanState(): ZoomPanState {
  return { scale: 1, tx: 0, ty: 0 }
}

/**
 * Clamps translation offsets so the zoomed image stays within the viewport frame.
 */
export function clampPan(
  tx: number,
  ty: number,
  scale: number,
  viewport: ViewportSize
): { tx: number; ty: number } {
  if (scale <= MIN_PREVIEW_ZOOM || viewport.width <= 0 || viewport.height <= 0) {
    return { tx: 0, ty: 0 }
  }

  const minTx = viewport.width * (1 - scale)
  const minTy = viewport.height * (1 - scale)

  return {
    tx: Math.max(minTx, Math.min(0, tx)),
    ty: Math.max(minTy, Math.min(0, ty))
  }
}

/**
 * Computes next ZoomPanState centered on a point relative to the viewport top-left.
 */
export function zoomAtPoint(
  state: ZoomPanState,
  nextScaleRaw: number,
  localX: number,
  localY: number,
  viewport: ViewportSize
): ZoomPanState {
  const nextScale = Math.max(
    MIN_PREVIEW_ZOOM,
    Math.min(MAX_PREVIEW_ZOOM, Number(nextScaleRaw.toFixed(4)))
  )

  if (nextScale <= MIN_PREVIEW_ZOOM + 0.001) {
    return createInitialZoomPanState()
  }

  const ratio = nextScale / state.scale
  const rawTx = localX - (localX - state.tx) * ratio
  const rawTy = localY - (localY - state.ty) * ratio
  const clamped = clampPan(rawTx, rawTy, nextScale, viewport)

  return {
    scale: nextScale,
    tx: clamped.tx,
    ty: clamped.ty
  }
}

/**
 * Applies a pointer drag delta to the current pan offsets while clamped to viewport bounds.
 */
export function panByDelta(
  state: ZoomPanState,
  dx: number,
  dy: number,
  viewport: ViewportSize
): ZoomPanState {
  if (state.scale <= MIN_PREVIEW_ZOOM) {
    return state
  }
  const clamped = clampPan(state.tx + dx, state.ty + dy, state.scale, viewport)
  return {
    scale: state.scale,
    tx: clamped.tx,
    ty: clamped.ty
  }
}
