import { expect, test } from "./fixtures/extension"

test.describe("Real Browser Page Interactions & Wheel Dispatcher", () => {
  test("unblocks right-click, scrolls smoothly, zooms on Alt+Wheel, and pins Image Hover Preview", async ({
    context,
    serviceWorker,
    baseUrl
  }) => {
    const page = await context.newPage()
    await page.goto(`${baseUrl}/?theme=light`)

    // Wait until content script initializes overlays
    await expect(
      page.locator("#browse-assist-quick-scroll-host")
    ).toBeAttached()

    // 1. Right-click is initially blocked by the page listener, then unblocked once Allow Right Click toggles on
    const blockedBefore = await page.evaluate(() => {
      const trap = document.getElementById("right-click-trap")
      if (!trap) return true
      return trap.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
      )
    })
    expect(blockedBefore).toBe(false)

    await serviceWorker.evaluate(async () => {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      const targetTab = tabs.find((tab) => typeof tab.id === "number")
      if (!targetTab?.id) {
        throw new Error("Target test tab not found from service worker")
      }
      await chrome.tabs.sendMessage(targetTab.id, {
        type: "TOGGLE_RIGHT_CLICK_SHORTCUT"
      })
    })

    await expect(page.locator("#browse-assist-toast-host")).toBeAttached()

    const unblockedAfter = await page.evaluate(() => {
      const trap = document.getElementById("right-click-trap")
      if (!trap) return false
      return trap.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
      )
    })
    expect(unblockedAfter).toBe(true)

    // 2. Smooth Scroll advances window.scrollY via real wheel input
    await page.mouse.move(400, 300)
    await page.mouse.wheel(0, 500)
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(100)

    // Reset scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)

    // 3. Mouse Pin-to-Zoom (Alt + Wheel) adjusts page zoom factor
    await page.keyboard.down("Alt")
    await page.mouse.wheel(0, -120)
    await page.keyboard.up("Alt")
    await expect
      .poll(() =>
        page.evaluate(() => {
          const z = parseFloat(
            document.body.style.getPropertyValue("zoom") || "1"
          )
          return Number.isNaN(z) ? 1 : z
        })
      )
      .toBeGreaterThan(1)

    // 4. Image Hover Preview mounts Shadow DOM host and pins on wheel via wheelDispatcher
    const previewImg = page.locator("#preview-target")
    await previewImg.scrollIntoViewIfNeeded()
    const box = await previewImg.boundingBox()
    expect(box).not.toBeNull()

    await page.keyboard.down("Shift")
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)

    const previewHost = page.locator("#browse-assist-image-preview-host")
    await expect(previewHost).toBeAttached({ timeout: 5_000 })

    // Wait past the 250ms reveal + morph settling before triggering Scroll-to-Pin
    await page.waitForTimeout(350)
    const scrollBeforePin = await page.evaluate(() => window.scrollY)
    await page.mouse.wheel(0, 120)
    await page.keyboard.up("Shift")
    const scrollAfterPin = await page.evaluate(() => window.scrollY)
    expect(scrollAfterPin).toBe(scrollBeforePin)

    // Pressing Escape unpins and closes the preview so normal wheel scrolling resumes
    await page.keyboard.press("Escape")
    await page.mouse.move(400, 300)
    await page.mouse.wheel(0, 400)
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(scrollBeforePin + 50)
  })
})
