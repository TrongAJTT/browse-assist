import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { APP_INFO } from "~core/constants"
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "~core/types"
import { en } from "~locales/en"
import { testStorageStore, useMockStorage } from "../../test/uiTestUtils"

vi.mock("@plasmohq/storage/hook", () => ({
  useStorage: (key: string, defaultValue: unknown) =>
    useMockStorage(key, defaultValue)
}))

import { AboutView } from "../AboutView"

describe("AboutView", () => {
  beforeEach(() => {
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS
    })
  })

  it("renders app version, external project links, libraries, and permissions", () => {
    const onBack = vi.fn()
    render(<AboutView onBack={onBack} />)

    expect(screen.getByText(en.common.appName)).toBeInTheDocument()
    expect(screen.getByText(`v${APP_INFO.version}`)).toBeInTheDocument()

    const expectedLinks = [
      { label: en.about.homePage, href: APP_INFO.homePageUrl },
      { label: en.about.changelog, href: APP_INFO.changelogUrl },
      { label: en.about.terms, href: APP_INFO.termsUrl },
      { label: en.about.policy, href: APP_INFO.privacyPolicyUrl }
    ]

    for (const item of expectedLinks) {
      const link = screen.getByRole("link", { name: item.label })
      expect(link).toHaveAttribute("href", item.href)
      expect(link).toHaveAttribute("target", "_blank")
      expect(link).toHaveAttribute("rel", "noopener noreferrer")
    }

    for (const lib of APP_INFO.libraries) {
      expect(screen.getByText(lib.name)).toBeInTheDocument()
    }

    for (const perm of APP_INFO.permissions) {
      expect(screen.getByText(perm.key)).toBeInTheDocument()
    }
  })

  it("invokes onBack when the back button is clicked", async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<AboutView onBack={onBack} />)

    await user.click(screen.getByTitle(en.common.backTip))
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
