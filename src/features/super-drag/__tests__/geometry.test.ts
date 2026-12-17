import { describe, expect, it } from "vitest"

import { DEFAULT_SUPER_DRAG_CONFIG } from "~core/types"
import {
  createAnnularSectorPath,
  getDragDirection,
  getRadialDirection,
  getTargetAction
} from "../geometry"

describe("super-drag geometry", () => {
  it("computes axis-dominant drag directions", () => {
    expect(getDragDirection(80, 20)).toBe("right")
    expect(getDragDirection(-80, 20)).toBe("left")
    expect(getDragDirection(10, 90)).toBe("down")
    expect(getDragDirection(10, -90)).toBe("up")
  })

  it("computes radial sector directions including quadrant boundaries", () => {
    expect(getRadialDirection(0, -100)).toBe("up")
    expect(getRadialDirection(100, 0)).toBe("right")
    expect(getRadialDirection(0, 100)).toBe("down")
    expect(getRadialDirection(-100, 0)).toBe("left")

    // Exact boundary angles: -135 deg -> up, -45 deg -> right, 45 deg -> down, 135 deg -> left
    expect(getRadialDirection(-50, -50)).toBe("up")
    expect(getRadialDirection(50, -50)).toBe("right")
    expect(getRadialDirection(50, 50)).toBe("down")
    expect(getRadialDirection(-50, 50)).toBe("left")
  })

  it("builds valid SVG annular sector path markup", () => {
    const path = createAnnularSectorPath(110, 110, 54, 96, -135, -45, 3.2)
    expect(path.startsWith("M ")).toBe(true)
    expect(path).toContain("A 96 96")
    expect(path).toContain("A 54 54")
    expect(path.endsWith("Z")).toBe(true)
  })

  it("resolves target actions per targetType and direction", () => {
    const config = {
      ...DEFAULT_SUPER_DRAG_CONFIG,
      textActions: { ...DEFAULT_SUPER_DRAG_CONFIG.textActions, up: "copy_to_clipboard" as const },
      linkActions: { ...DEFAULT_SUPER_DRAG_CONFIG.linkActions, down: "copy_markdown" as const },
      imageActions: { ...DEFAULT_SUPER_DRAG_CONFIG.imageActions, left: "search_image" as const }
    }

    expect(getTargetAction(config, "text", "up")).toBe("copy_to_clipboard")
    expect(getTargetAction(config, "link", "down")).toBe("copy_markdown")
    expect(getTargetAction(config, "image", "left")).toBe("search_image")
  })
})
