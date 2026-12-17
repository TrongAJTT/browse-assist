import { render, screen, waitFor, within } from "@testing-library/react"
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
  MockPlasmoStorage,
  installChromeMock,
  testStorageStore,
  useMockStorage
} from "../test/uiTestUtils"

vi.mock("@plasmohq/storage/hook", () => ({
  useStorage: (key: string, defaultValue: unknown) =>
    useMockStorage(key, defaultValue)
}))

vi.mock("@plasmohq/storage", () => ({
  Storage: MockPlasmoStorage
}))

import IndexPopup from "../popup"

describe("IndexPopup", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/")
    installChromeMock({ activeTabUrl: "https://example.com/post" })
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      [STORAGE_KEYS.SITE_RULES]: DEFAULT_SITE_RULES
    })
  })

  it("renders feature list, toggles a feature switch, and updates storage", async () => {
    const user = userEvent.setup()
    render(<IndexPopup />)

    expect(screen.getByText(en.features.smoothScroll.title)).toBeInTheDocument()
    expect(screen.getByText(en.features.superDrag.title)).toBeInTheDocument()

    // Toggle Smooth Scroll off
    const smoothScrollTitle = screen.getByText(en.features.smoothScroll.title)
    const row = smoothScrollTitle.closest(".group") as HTMLElement
    const smoothScrollSwitch = within(row).getByRole("switch")
    expect(smoothScrollSwitch).toHaveAttribute("aria-checked", "true")

    await user.click(smoothScrollSwitch)

    const updated = testStorageStore.get<FeatureSettings>(STORAGE_KEYS.SETTINGS)
    expect(updated.smoothScroll).toBe(false)
    expect(smoothScrollSwitch).toHaveAttribute("aria-checked", "false")
  })

  it("filters features by search query and resets filters when empty", async () => {
    const user = userEvent.setup()
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: {
        ...DEFAULT_SETTINGS,
        popupNavigation: {
          ...DEFAULT_SETTINGS.popupNavigation,
          showSearchAndFilter: true
        }
      },
      [STORAGE_KEYS.SITE_RULES]: DEFAULT_SITE_RULES
    })

    render(<IndexPopup />)

    const searchInput = screen.getByPlaceholderText(
      en.popup.searchPlaceholder
    )
    await user.type(searchInput, "Video Wheel")

    expect(
      screen.getByText(en.features.videoWheelControl.title)
    ).toBeInTheDocument()
    expect(
      screen.queryByText(en.features.smoothScroll.title)
    ).not.toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, "zzzz-nonexistent-query")
    expect(screen.getByText(en.popup.noResults)).toBeInTheDocument()

    await user.click(
      screen.getByRole("button", { name: en.popup.resetFilters })
    )
    expect(screen.getByText(en.features.smoothScroll.title)).toBeInTheDocument()
  })

  it("navigates to sub-settings, AboutView, and SiteRules view", async () => {
    const user = userEvent.setup()
    render(<IndexPopup />)

    // Navigate to Smooth Scroll settings by clicking the row title
    await user.click(screen.getByText(en.features.smoothScroll.title))
    expect(screen.getByTitle(en.common.backTip)).toBeInTheDocument()
    await user.click(screen.getByTitle(en.common.backTip))

    // Navigate to AboutView
    await user.click(screen.getByTitle(en.popup.tooltips.about))
    expect(screen.getByText(en.about.projectAndLegal)).toBeInTheDocument()
    await user.click(screen.getByTitle(en.common.backTip))

    // Navigate to Site Rules
    await user.click(screen.getByTitle(en.siteRules.appBarTip))
    expect(
      screen.getByRole("button", { name: en.siteRules.addRuleTitle })
    ).toBeInTheDocument()
  })

  it("shows site-off indicator when active tab matches a global site rule", async () => {
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      [STORAGE_KEYS.SITE_RULES]: [
        {
          id: "rule-1",
          pattern: "example.com",
          enabled: true,
          scope: "all"
        }
      ]
    })

    render(<IndexPopup />)

    await waitFor(() => {
      expect(
        screen.getAllByText(en.siteRules.siteOffBadge).length
      ).toBeGreaterThan(0)
    })
  })
})
