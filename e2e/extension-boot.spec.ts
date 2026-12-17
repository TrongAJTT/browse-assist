import { expect, test } from "./fixtures/extension"

test.describe("Extension Boot & UI Integrity", () => {
  test("loads service worker, popup, options, and manifest app icon without runtime errors", async ({
    extensionId,
    openPopup,
    openOptions
  }) => {
    expect(extensionId).toMatch(/^[a-p]{32}$/)

    const popup = await openPopup()
    const popupErrors: string[] = []
    popup.on("pageerror", (err) => popupErrors.push(err.message))
    popup.on("console", (msg) => {
      if (msg.type() === "error") popupErrors.push(msg.text())
    })

    await expect(
      popup.getByRole("heading", { name: "Browse Assist" })
    ).toBeVisible()

    const popupIcon = popup.locator('img[alt="Browse Assist"]').first()
    await expect(popupIcon).toBeVisible()
    await expect
      .poll(() =>
        popupIcon.evaluate((img: HTMLImageElement) => img.naturalWidth)
      )
      .toBeGreaterThan(0)

    const options = await openOptions()
    const optionsErrors: string[] = []
    options.on("pageerror", (err) => optionsErrors.push(err.message))
    options.on("console", (msg) => {
      if (msg.type() === "error") optionsErrors.push(msg.text())
    })

    await expect(
      options.getByRole("heading", { name: "Browse Assist Settings" })
    ).toBeVisible()

    const optionsIcon = options.locator('img[alt="Browse Assist"]').first()
    await expect(optionsIcon).toBeVisible()
    await expect
      .poll(() =>
        optionsIcon.evaluate((img: HTMLImageElement) => img.naturalWidth)
      )
      .toBeGreaterThan(0)

    expect(popupErrors).toEqual([])
    expect(optionsErrors).toEqual([])
  })
})
