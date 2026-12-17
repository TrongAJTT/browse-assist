import { afterEach, describe, expect, it } from "vitest"

import { applyShadowTheme, createShadowHost } from "../shadowHost"
import { OVERLAY_Z_INDEX } from "../shadowTokens"

describe("shadowHost & shadowTokens", () => {
  const createdIds: string[] = []

  afterEach(() => {
    while (createdIds.length > 0) {
      const id = createdIds.pop()!
      document.getElementById(id)?.remove()
    }
  })

  it("supports legacy numeric zIndex signature and injects SHADOW_BASE_CSS", () => {
    const id = "test-shadow-legacy"
    createdIds.push(id)

    const { host, shadow } = createShadowHost(id, OVERLAY_Z_INDEX.panel)

    expect(host.getAttribute("data-browse-assist-internal")).toBe("true")
    expect(host.getAttribute("data-ba-theme")).toBe("dark")
    expect(host.style.zIndex).toBe(String(OVERLAY_Z_INDEX.panel))
    expect(shadow.mode).toBe("open")

    const baseStyle = shadow.querySelector('style[data-ba-base="true"]')
    expect(baseStyle?.textContent).toContain("--ba-surface-glass")
    expect(baseStyle?.textContent).toContain(':host([data-ba-theme="light"])')
  })

  it("supports CreateShadowHostOptions with closed mode, light theme, and custom hostCssText", () => {
    const id = "test-shadow-options"
    createdIds.push(id)

    const { host, shadow } = createShadowHost(id, {
      mode: "closed",
      theme: "light",
      zIndex: OVERLAY_Z_INDEX.fab,
      hostCssText: "position: fixed; inset: 0; pointer-events: none;"
    })

    expect(host.getAttribute("data-ba-theme")).toBe("light")
    expect(host.style.pointerEvents).toBe("none")
    expect(shadow.mode).toBe("closed")
    expect(shadow.querySelector('style[data-ba-base="true"]')).not.toBeNull()
  })

  it("updates host data-ba-theme via applyShadowTheme", () => {
    const id = "test-shadow-theme-toggle"
    createdIds.push(id)

    const { host } = createShadowHost(id)
    expect(host.getAttribute("data-ba-theme")).toBe("dark")

    applyShadowTheme(host, "light")
    expect(host.getAttribute("data-ba-theme")).toBe("light")

    applyShadowTheme(null, "dark")
    expect(host.getAttribute("data-ba-theme")).toBe("light")
  })
})
