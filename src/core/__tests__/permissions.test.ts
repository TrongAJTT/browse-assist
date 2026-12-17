import { describe, expect, it } from "vitest"

import packageJson from "../../../package.json"
import { en } from "../../locales/en"
import { getDeclaredPermissions, PERMISSION_CATALOG } from "../constants"

describe("getDeclaredPermissions", () => {
  it("includes activeTab for Chromium/default targets", () => {
    const defaultPerms = getDeclaredPermissions(undefined).map((p) => p.key)
    const chromePerms = getDeclaredPermissions("chrome-mv3").map((p) => p.key)
    const edgePerms = getDeclaredPermissions("edge-mv3").map((p) => p.key)

    expect(defaultPerms).toEqual([
      "storage",
      "activeTab",
      "contextMenus",
      "clipboardWrite",
      "search"
    ])
    expect(chromePerms).toEqual(defaultPerms)
    expect(edgePerms).toEqual(defaultPerms)
  })

  it("omits activeTab and deduplicates menus alias for Firefox targets", () => {
    const firefoxPerms = getDeclaredPermissions("firefox-mv3").map((p) => p.key)

    expect(firefoxPerms).toEqual([
      "storage",
      "contextMenus",
      "clipboardWrite",
      "search"
    ])
    expect(firefoxPerms).not.toContain("activeTab")
  })

  it("stays aligned with package.json manifest permissions and English locale keys", () => {
    const catalogKeys = new Set<string>(PERMISSION_CATALOG.map((p) => p.key))
    // Firefox requires "menus" alongside "contextMenus" as a technical alias; it is not shown separately.
    const ignoredAliases = new Set(["menus"])

    const chromeManifestPerms = packageJson.manifest.permissions
    const firefoxManifestPerms =
      packageJson.manifest.overrides.firefox.permissions

    for (const perm of [...chromeManifestPerms, ...firefoxManifestPerms]) {
      if (ignoredAliases.has(perm)) continue
      expect(catalogKeys.has(perm)).toBe(true)
    }

    for (const item of PERMISSION_CATALOG) {
      expect(en.about.permissionNames[item.key]).toBeTruthy()
      expect(en.about.permissions[item.key]).toBeTruthy()
    }
  })
})
