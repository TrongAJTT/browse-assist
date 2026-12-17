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

import { VideoWheelControlSettingsView } from "../SettingsView"

describe("VideoWheelControlSettingsView", () => {
  beforeEach(() => {
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS
    })
  })

  it("switches tabs and toggles Number Keys Seek (0-9) in storage", async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<VideoWheelControlSettingsView onBack={onBack} />)

    const tabs = en.features.videoWheelControl.settings.tabs

    // Navigate to Seek tab
    await user.click(screen.getByRole("tab", { name: tabs.seek }))

    const numberSeekTitle = screen.getByText(
      en.features.videoWheelControl.settings.numberKeySeek
    )
    const numberSeekRow = numberSeekTitle.closest(".group") as HTMLElement
    const numberSeekSwitch = within(numberSeekRow).getByRole("switch")
    expect(numberSeekSwitch).toHaveAttribute("aria-checked", "true")

    await user.click(numberSeekSwitch)

    const updated = testStorageStore.get<FeatureSettings>(STORAGE_KEYS.SETTINGS)
    expect(updated.videoWheelControlConfig.enableNumberSeek).toBe(false)
    expect(numberSeekSwitch).toHaveAttribute("aria-checked", "false")

    // Switch to Speed and Extra tabs cleanly
    await user.click(screen.getByRole("tab", { name: tabs.speed }))
    expect(
      screen.getAllByText(en.features.videoWheelControl.settings.speedControl)
        .length
    ).toBeGreaterThan(0)

    await user.click(screen.getByRole("tab", { name: tabs.extra }))
    expect(
      screen.getByText(en.features.videoWheelControl.settings.osd)
    ).toBeInTheDocument()

    await user.click(screen.getByTitle(en.common.backTip))
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
