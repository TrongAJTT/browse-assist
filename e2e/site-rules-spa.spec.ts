import { expect, test } from "./fixtures/extension"

test.describe("Per-Site Wildcard Rules & SPA Navigation", () => {
  test("activates/deactivates features dynamically when pushState enters an excluded SPA route", async ({
    context,
    baseUrl,
    openOptions
  }) => {
    const options = await openOptions("#site-rules")

    await options.getByRole("button", { name: "Add Rule" }).click()
    const patternInput = options.getByPlaceholder(
      "figma.com, *.google.com, docs.google.com/app/*"
    )
    await patternInput.fill("127.0.0.1/spa/blocked*")
    await options.getByRole("button", { name: "Add", exact: true }).click()

    await expect(
      options.getByText("127.0.0.1/spa/blocked*").first()
    ).toBeVisible()

    // Navigate to an allowed SPA route first
    const page = await context.newPage()
    await page.goto(`${baseUrl}/spa/allowed`)

    const quickScrollHost = page.locator("#browse-assist-quick-scroll-host")
    await expect(quickScrollHost).toBeAttached()

    // Perform client-side pushState navigation into the excluded path
    await page.locator("#spa-go-blocked").click()
    await expect(page.locator("#current-path")).toHaveText("/spa/blocked")
    await expect(quickScrollHost).toHaveCount(0)

    // Return via SPA navigation back to allowed path -> feature re-activates
    await page.locator("#spa-go-allowed").click()
    await expect(page.locator("#current-path")).toHaveText("/spa/allowed")
    await expect(quickScrollHost).toBeAttached()
  })
})
