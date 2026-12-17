import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DEFAULT_SETTINGS, STORAGE_KEYS, type SiteRule } from "~core/types"
import { en } from "~locales/en"
import { testStorageStore, useMockStorage } from "../../test/uiTestUtils"

vi.mock("@plasmohq/storage/hook", () => ({
  useStorage: (key: string, defaultValue: unknown) =>
    useMockStorage(key, defaultValue)
}))

import { SiteRulesManager } from "../SiteRulesManager"

function ControlledSiteRules({
  initialRules = [],
  variant = "options",
  currentUrl
}: {
  initialRules?: SiteRule[]
  variant?: "popup" | "options"
  currentUrl?: string | null
}) {
  const [rules, setRules] = useState<SiteRule[]>(initialRules)
  return (
    <SiteRulesManager
      variant={variant}
      rules={rules}
      onChangeRules={(updater) => setRules((prev) => updater(prev))}
      currentUrl={currentUrl}
    />
  )
}

describe("SiteRulesManager", () => {
  beforeEach(() => {
    testStorageStore.reset({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS
    })
  })

  it("validates invalid patterns and adds, edits, toggles, and deletes a rule", async () => {
    const user = userEvent.setup()
    render(
      <ControlledSiteRules
        variant="options"
        currentUrl="https://news.ycombinator.com/item?id=1"
      />
    )

    // Open Add Rule modal (prefilled with current hostname)
    await user.click(
      screen.getByRole("button", { name: en.siteRules.addRuleTitle })
    )
    const input = screen.getByPlaceholderText(en.siteRules.patternPlaceholder)
    expect(input).toHaveValue("news.ycombinator.com")
    await waitFor(() => expect(input).toHaveFocus())

    // Invalid pattern triggers validation error
    await user.clear(input)
    await user.type(input, "invalid pattern !!")
    await user.click(
      screen.getByRole("button", { name: en.siteRules.addButton })
    )
    expect(screen.getByText(en.siteRules.invalidPattern)).toBeInTheDocument()

    // Save valid rule
    await user.clear(input)
    await user.type(input, "https://docs.example.com/guide")
    await user.click(
      screen.getByRole("button", { name: en.siteRules.addButton })
    )

    expect(
      screen.getAllByText("https://docs.example.com/guide").length
    ).toBeGreaterThan(0)

    // Edit rule
    await user.click(screen.getByTitle(en.siteRules.editTip))
    const editInput = screen.getByPlaceholderText(
      en.siteRules.patternPlaceholder
    )
    await waitFor(() => expect(editInput).toHaveFocus())
    await user.clear(editInput)
    await user.type(editInput, "*.example.org")
    await user.click(screen.getByRole("button", { name: en.siteRules.save }))
    expect(screen.getAllByText("*.example.org").length).toBeGreaterThan(0)

    // Toggle rule active switch off
    const ruleSwitch = screen.getByRole("switch", { name: "*.example.org" })
    expect(ruleSwitch).toHaveAttribute("aria-checked", "true")
    await user.click(ruleSwitch)
    expect(ruleSwitch).toHaveAttribute("aria-checked", "false")

    // Delete rule
    await user.click(screen.getByTitle(en.siteRules.deleteTip))
    expect(screen.queryByText("*.example.org")).not.toBeInTheDocument()
  })

  it("requires at least one feature when scope is selected and closes modal on Escape", async () => {
    const user = userEvent.setup()
    render(<ControlledSiteRules variant="popup" />)

    await user.click(
      screen.getByRole("button", { name: en.siteRules.addRuleTitle })
    )
    const input = screen.getByPlaceholderText(en.siteRules.patternPlaceholder)
    await user.clear(input)
    await user.type(input, "example.com")

    await user.click(screen.getByText(en.siteRules.scopeSelected))
    // Uncheck default pre-selected superDrag
    await user.click(screen.getByText(en.features.superDrag.title))
    await user.click(
      screen.getByRole("button", { name: en.siteRules.addButton })
    )

    expect(
      screen.getByText(en.siteRules.selectAtLeastOne)
    ).toBeInTheDocument()

    await user.keyboard("{Escape}")
    expect(
      screen.queryByPlaceholderText(en.siteRules.patternPlaceholder)
    ).not.toBeInTheDocument()
  })

  it("shows rule search input when 6 or more rules exist and filters by pattern", async () => {
    const user = userEvent.setup()
    const manyRules: SiteRule[] = [
      "alpha.com",
      "beta.com",
      "gamma.com",
      "delta.com",
      "epsilon.com",
      "zeta.org"
    ].map((pattern, idx) => ({
      id: `rule-${idx}`,
      pattern,
      enabled: true,
      scope: "all"
    }))

    render(<ControlledSiteRules initialRules={manyRules} />)

    const searchInput = screen.getByPlaceholderText(
      en.siteRules.searchPlaceholder
    )
    await user.type(searchInput, "zeta")

    expect(screen.getAllByText("zeta.org").length).toBeGreaterThan(0)
    expect(screen.queryByText("alpha.com")).not.toBeInTheDocument()
  })
})
