import { describe, expect, it } from "vitest"

import {
  computePanMetrics,
  computePanSample,
  PAN_DEADZONE_PX,
  PAN_MAX_RANGE_PX,
  PAN_MAX_SPEED_PX_PER_SEC,
  PAN_MIN_RANGE_PX,
  stepCoastVelocity
} from "../panPhysics"

describe("quick-scroll panPhysics", () => {
  it("computes pan origin and clamps up/down ranges near viewport edges", () => {
    // Centered container has full up & down range
    const centered = computePanMetrics({ top: 360, height: 80 }, 800)
    expect(centered.originY).toBe(400)
    expect(centered.upRange).toBe(PAN_MAX_RANGE_PX)
    expect(centered.downRange).toBe(PAN_MAX_RANGE_PX)

    // Bottom-anchored container clamps downRange to minimum usable range
    const nearBottom = computePanMetrics({ top: 730, height: 50 }, 800)
    expect(nearBottom.originY).toBe(755)
    expect(nearBottom.upRange).toBe(PAN_MAX_RANGE_PX)
    expect(nearBottom.downRange).toBe(PAN_MIN_RANGE_PX)

    // Top-anchored container clamps upRange to minimum usable range
    const nearTop = computePanMetrics({ top: 10, height: 40 }, 800)
    expect(nearTop.originY).toBe(30)
    expect(nearTop.upRange).toBe(PAN_MIN_RANGE_PX)
    expect(nearTop.downRange).toBe(PAN_MAX_RANGE_PX)
  })

  it("returns zero velocity inside deadzone and monotonic directional velocity outside", () => {
    const metrics = computePanMetrics({ top: 360, height: 80 }, 800)

    expect(computePanSample(0, metrics)).toEqual({
      direction: 0,
      intensity: 0,
      velocityPxPerSec: 0
    })
    expect(computePanSample(PAN_DEADZONE_PX, metrics)).toEqual({
      direction: 0,
      intensity: 0,
      velocityPxPerSec: 0
    })
    expect(computePanSample(-PAN_DEADZONE_PX, metrics)).toEqual({
      direction: 0,
      intensity: 0,
      velocityPxPerSec: 0
    })

    const upNear = computePanSample(-25, metrics)
    const upFar = computePanSample(-120, metrics)
    expect(upNear.direction).toBe(-1)
    expect(upNear.velocityPxPerSec).toBeLessThan(0)
    expect(upFar.velocityPxPerSec).toBeLessThan(upNear.velocityPxPerSec)
    expect(upFar.intensity).toBeGreaterThan(upNear.intensity)

    const downNear = computePanSample(25, metrics)
    const downFar = computePanSample(120, metrics)
    expect(downNear.direction).toBe(1)
    expect(downNear.velocityPxPerSec).toBeGreaterThan(0)
    expect(downFar.velocityPxPerSec).toBeGreaterThan(downNear.velocityPxPerSec)
  })

  it("reaches full high speed at maximum drag offset", () => {
    const metrics = computePanMetrics({ top: 360, height: 80 }, 800)
    const maxDown = computePanSample(PAN_MAX_RANGE_PX, metrics)
    const maxUp = computePanSample(-PAN_MAX_RANGE_PX, metrics)

    expect(maxDown.intensity).toBe(1)
    expect(maxDown.velocityPxPerSec).toBe(PAN_MAX_SPEED_PX_PER_SEC)
    expect(maxUp.intensity).toBe(1)
    expect(maxUp.velocityPxPerSec).toBe(-PAN_MAX_SPEED_PX_PER_SEC)
  })

  it("decays coasting velocity exponentially and stops below threshold", () => {
    const v1 = stepCoastVelocity(1000, 0.1)
    expect(v1).toBeGreaterThan(0)
    expect(v1).toBeLessThan(1000)

    // Frame-rate independence: two 50ms steps == one 100ms step
    const vSplit = stepCoastVelocity(stepCoastVelocity(1000, 0.05), 0.05)
    expect(vSplit).toBeCloseTo(v1, 5)

    // Decays to 0 after sufficient time
    let v = 500
    for (let i = 0; i < 40; i++) {
      v = stepCoastVelocity(v, 0.05)
    }
    expect(v).toBe(0)
  })
})
