import { expect, test } from "./fixtures/extension"

test.describe("Content Script Shadow DOM Overlays & Live Toggle Sync", () => {
  test("mounts adaptive Shadow DOM hosts and unmounts live when toggled off in popup", async ({
    context,
    baseUrl,
    openPopup
  }) => {
    const page = await context.newPage()
    await page.goto(`${baseUrl}/?theme=light`)

    const quickScrollHost = page.locator("#browse-assist-quick-scroll-host")
    const quickHubHost = page.locator("#browse-assist-quick-hub-host")

    await expect(quickScrollHost).toBeAttached()
    await expect(quickScrollHost).toHaveAttribute(
      "data-browse-assist-internal",
      "true"
    )
    await expect(quickScrollHost).toHaveAttribute("data-ba-theme", "light")
    await expect(quickHubHost).toBeAttached()
    await expect(quickHubHost).toHaveAttribute("data-ba-theme", "light")

    // Dark page background updates adaptive Shadow DOM theme attribute
    await page.goto(`${baseUrl}/?theme=dark`)
    await expect(quickScrollHost).toHaveAttribute("data-ba-theme", "dark")
    await expect(quickHubHost).toHaveAttribute("data-ba-theme", "dark")

    // Live toggle off Quick Scroll from popup without reloading web tab
    const popup = await openPopup()
    const quickScrollRow = popup
      .locator("div.py-3")
      .filter({ hasText: "Quick Scroll Buttons" })
      .first()
    const quickScrollSwitch = quickScrollRow.getByRole("switch")
    await quickScrollSwitch.click()
    await expect(quickScrollSwitch).toHaveAttribute("aria-checked", "false")

    await expect(quickScrollHost).toHaveCount(0)

    // Re-enable Quick Scroll from popup -> host mounts back live
    await quickScrollSwitch.click()
    await expect(quickScrollSwitch).toHaveAttribute("aria-checked", "true")
    await expect(quickScrollHost).toBeAttached()
  })
})
