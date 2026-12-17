import { expect, test } from "./fixtures/extension"

test.describe("UI Lazy i18n & Cross-Context Storage Sync", () => {
  test("lazy-loads UI locale chunk on language switch, persists across reload, and syncs toggles", async ({
    openPopup,
    openOptions
  }) => {
    const popup = await openPopup()
    const errors: string[] = []
    popup.on("pageerror", (err) => errors.push(err.message))

    // Open Preferences view via header gear icon
    await popup.locator('button[title="Preferences & Theme"]').click()
    await expect(
      popup.getByRole("button", { name: "Preferences", exact: true })
    ).toBeVisible()

    // Switch language to Vietnamese (triggers dynamic import of ui/vi chunk)
    await popup.getByRole("button", { name: "Language" }).click()
    await popup.getByRole("option", { name: "Tiếng Việt" }).click()

    await expect(
      popup.getByRole("button", { name: "Tùy chọn", exact: true })
    ).toBeVisible()

    // Reload popup: both Vietnamese language and rememberLastView ("preferences") persist
    await popup.reload()
    await popup.waitForLoadState("domcontentloaded")
    await expect(
      popup.getByRole("button", { name: "Tùy chọn", exact: true })
    ).toBeVisible()

    // Return to main view in Vietnamese and check localized feature title
    await popup.getByRole("button", { name: "Tùy chọn", exact: true }).click()
    await expect(
      popup.getByText("Siêu kéo thả", { exact: true })
    ).toBeVisible()

    // Verify no raw __MSG_ tokens leaked
    const bodyText = await popup.locator("body").innerText()
    expect(bodyText).not.toContain("__MSG_")

    // Switch back to English before checking cross-page toggle sync
    await popup.locator('button[title="Tùy chọn & Giao diện"]').click()
    await popup.getByRole("button", { name: "Ngôn ngữ" }).click()
    await popup.getByRole("option", { name: "English" }).click()
    await expect(
      popup.getByRole("button", { name: "Preferences", exact: true })
    ).toBeVisible()
    await popup.getByRole("button", { name: "Preferences", exact: true }).click()

    // Locate Quick Scroll row in popup and toggle it off
    const popupQuickScrollRow = popup
      .locator("div.py-3")
      .filter({ hasText: "Quick Scroll Buttons" })
      .first()
    const popupSwitch = popupQuickScrollRow.getByRole("switch")
    await expect(popupSwitch).toHaveAttribute("aria-checked", "true")
    await popupSwitch.click()
    await expect(popupSwitch).toHaveAttribute("aria-checked", "false")

    // Verify Options page reflects the synced toggle state
    const options = await openOptions()
    const optionsQuickScrollCard = options
      .locator("section div.rounded-2xl")
      .filter({ hasText: "Quick Scroll Buttons" })
      .first()
    const optionsSwitch = optionsQuickScrollCard.getByRole("switch")
    await expect(optionsSwitch).toHaveAttribute("aria-checked", "false")

    expect(errors).toEqual([])
  })
})
