import { describe, expect, it } from "vitest"

import {
  createInitialZoomPanState,
  MAX_PREVIEW_ZOOM,
  MIN_PREVIEW_ZOOM,
  panByDelta,
  zoomAtPoint
} from "../zoomPan"

describe("image-hover-preview zoomPan math", () => {
  const viewport = { width: 400, height: 300 }

  it("zooms centered on cursor and clamps within [MIN, MAX]", () => {
    const initial = createInitialZoomPanState()
    const zoomed = zoomAtPoint(initial, 2, 100, 150, viewport)

    expect(zoomed.scale).toBe(2)
    // Point (100, 150) should remain at (100, 150): tx + 100 * 2 = 100 -> tx = -100
    expect(zoomed.tx).toBe(-100)
    expect(zoomed.ty).toBe(-150)

    const overMax = zoomAtPoint(zoomed, 99, 200, 150, viewport)
    expect(overMax.scale).toBe(MAX_PREVIEW_ZOOM)

    const belowMin = zoomAtPoint(zoomed, 0.5, 200, 150, viewport)
    expect(belowMin).toEqual({ scale: MIN_PREVIEW_ZOOM, tx: 0, ty: 0 })
  })

  it("pans within clamped bounds and ignores pan when at 1x", () => {
    const initial = createInitialZoomPanState()
    expect(panByDelta(initial, 50, -50, viewport)).toEqual(initial)

    const zoomed = zoomAtPoint(initial, 2, 200, 150, viewport) // tx=-200, ty=-150
    const panned = panByDelta(zoomed, 100, 50, viewport)
    expect(panned).toEqual({ scale: 2, tx: -100, ty: -100 })

    // Clamps to [minTx=-400, 0] and [minTy=-300, 0]
    const clampedTopLeft = panByDelta(zoomed, 500, 500, viewport)
    expect(clampedTopLeft).toEqual({ scale: 2, tx: 0, ty: 0 })

    const clampedBottomRight = panByDelta(zoomed, -500, -500, viewport)
    expect(clampedBottomRight).toEqual({ scale: 2, tx: -400, ty: -300 })
  })
})
