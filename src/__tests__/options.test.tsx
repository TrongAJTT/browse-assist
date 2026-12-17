import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  DEFAULT_SETTINGS,
  DEFAULT_SITE_RULES,
  STORAGE_KEYS,
  type FeatureSettings
} from "~core/types"
import { en } from "~locales/en"
import {
  installChromeMock,
  testStorageStore,
  useMockStorage
} from "../test/uiTestUtils"

const openExtensionPopupMock = vi.fn().mockResolvedValue(undefined)
const clearAllExtensionDataMock = vi.fn().mockResolvedValue(undefined)

vi.mock("@plasmohq/storage/hook", () => ({
  useStorage: (key: string, defaultValue: unknown) =>
    useMockStorage(key, defaultValue)
}))

vi.mock("~core/popupHelper", () => ({
  openExtensionPopup: (...args: unknown[]) => openExtensionPopupMock(...args)
}))

vi.mock("~core/storage", () => ({
  clearAllExtensionData: (...args: unknown[]) =>
    clearAllExtensionDataMock(...args)
}))

import OptionsPage from "../options"

describe("OptionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    installChromeMock()
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      [STORAGE_KEYS.SITE_RULES]: DEFAULT_SITE_RULES
    })
  })

  it("renders header navigation actions, shortcuts table, and site rules section", () => {
    render(<OptionsPage />)

    expect(screen.getByText(en.options.title)).toBeInTheDocument()
    expect(screen.getByText(en.options.activeModules)).toBeInTheDocument()
    expect(screen.getByText(en.options.shortcutsTitle)).toBeInTheDocument()
    expect(screen.getByText(en.siteRules.title)).toBeInTheDocument()
  })

  it("opens targeted popup views from header buttons", async () => {
    const user = userEvent.setup()
    render(<OptionsPage />)

    await user.click(screen.getByRole("button", { name: en.options.openPopup }))
    expect(openExtensionPopupMock).toHaveBeenCalledWith("main")

    await user.click(
      screen.getByRole("button", { name: en.options.preferences })
    )
    expect(openExtensionPopupMock).toHaveBeenCalledWith("preferences")

    await user.click(screen.getByRole("button", { name: en.options.about }))
    expect(openExtensionPopupMock).toHaveBeenCalledWith("about")
  })

  it("clears extension data and resets settings via StorageDangerZone modal", async () => {
    const user = userEvent.setup()
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: {
        ...DEFAULT_SETTINGS,
        smoothScroll: false
      },
      [STORAGE_KEYS.SITE_RULES]: DEFAULT_SITE_RULES
    })

    render(<OptionsPage />)

    await user.click(
      screen.getByRole("button", { name: en.options.storage.clearAll })
    )
    expect(screen.getByText(en.options.modal.title)).toBeInTheDocument()

    await user.click(
      screen.getByRole("button", { name: en.options.modal.confirm })
    )

    expect(clearAllExtensionDataMock).toHaveBeenCalledTimes(1)
    const reset = testStorageStore.get<FeatureSettings>(STORAGE_KEYS.SETTINGS)
    expect(reset.smoothScroll).toBe(DEFAULT_SETTINGS.smoothScroll)
    expect(screen.getByText(en.options.storage.cleared)).toBeInTheDocument()
  })
})
