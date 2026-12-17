import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type FeatureSettings
} from "~core/types"
import { en } from "~locales/en"
import { testStorageStore, useMockStorage } from "../../../test/uiTestUtils"

vi.mock("@plasmohq/storage/hook", () => ({
  useStorage: (key: string, defaultValue: unknown) =>
    useMockStorage(key, defaultValue)
}))

import { SuperDragSettingsView } from "../SettingsView"

describe("SuperDragSettingsView", () => {
  beforeEach(() => {
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS
    })

    const globalObj = globalThis as unknown as Record<string, unknown>
    globalObj.chrome = {
      ...(globalObj.chrome as object),
      extension: {
        isAllowedIncognitoAccess: vi.fn((cb: (allowed: boolean) => void) =>
          cb(false)
        )
      }
    }
  })

  it("switches target tabs, toggles target option, and updates directional action", async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<SuperDragSettingsView onBack={onBack} />)

    const tabs = en.features.superDrag.settings.tabs

    // Switch to Images tab (disabled by default in DEFAULT_SUPER_DRAG_CONFIG)
    await user.click(screen.getByRole("tab", { name: tabs.image }))
    expect(
      screen.getByText(en.features.superDrag.settings.imagesDisabled)
    ).toBeTruthy()

    // Enable Drag Images toggle
    const dragImagesRow = screen
      .getByText(en.features.superDrag.settings.dragImages)
      .closest(".group") as HTMLElement
    const imagesToggle = within(dragImagesRow).getByRole("switch")
    await user.click(imagesToggle)

    const afterEnable = testStorageStore.get<FeatureSettings>(
      STORAGE_KEYS.SETTINGS
    )
    expect(afterEnable.superDragConfig.openImages).toBe(true)

    // Directional D-Pad should now render for images
    const topSelect = screen
      .getByText(en.common.top)
      .closest("div")!
      .parentElement!.querySelector("select")!
    await user.selectOptions(topSelect, "search_image")

    const afterAction = testStorageStore.get<FeatureSettings>(
      STORAGE_KEYS.SETTINGS
    )
    expect(afterAction.superDragConfig.imageActions.up).toBe("search_image")

    // Disables incognito option when incognito access is not granted
    const incognitoOpt = within(topSelect).getByRole("option", {
      name: new RegExp(en.features.superDrag.settings.actions.open_incognito_active)
    }) as HTMLOptionElement
    expect(incognitoOpt.disabled).toBe(true)
  })

  it("resets directional actions for the active target tab", async () => {
    const user = userEvent.setup()
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: {
        ...DEFAULT_SETTINGS,
        superDragConfig: {
          ...DEFAULT_SETTINGS.superDragConfig,
          linkActions: {
            up: "none",
            down: "none",
            left: "none",
            right: "none"
          }
        }
      }
    })

    render(<SuperDragSettingsView onBack={vi.fn()} />)
    await user.click(
      screen.getByRole("tab", { name: en.features.superDrag.settings.tabs.link })
    )

    await user.click(screen.getByRole("button", { name: en.common.reset }))

    const updated = testStorageStore.get<FeatureSettings>(STORAGE_KEYS.SETTINGS)
    expect(updated.superDragConfig.linkActions).toEqual(
      DEFAULT_SETTINGS.superDragConfig.linkActions
    )
  })
})
