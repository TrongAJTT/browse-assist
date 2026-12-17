import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  test as base,
  chromium,
  type BrowserContext,
  type Page,
  type Worker
} from "@playwright/test"

import { startTestServer, type TestServerHandle } from "./testServer"

const EXTENSION_DIST_DIR = path.resolve(process.cwd(), "build/chrome-mv3-prod")

export interface ExtensionFixtures {
  context: BrowserContext
  extensionId: string
  serviceWorker: Worker
  baseUrl: string
  openPopup: () => Promise<Page>
  openOptions: (hash?: string) => Promise<Page>
}

export const test = base.extend<ExtensionFixtures>({
  // eslint-disable-next-line no-empty-pattern
  baseUrl: async ({}, use) => {
    const server: TestServerHandle = await startTestServer()
    try {
      await use(server.baseUrl)
    } finally {
      await server.close()
    }
  },

  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const manifestPath = path.join(EXTENSION_DIST_DIR, "manifest.json")
    if (!fs.existsSync(manifestPath)) {
      throw new Error(
        `Missing production build at ${EXTENSION_DIST_DIR}. Run "pnpm test:e2e:build" first.`
      )
    }

    const userDataDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "browse-assist-pw-")
    )
    const isHeaded = process.argv.includes("--headed")
    const launchArgs = [
      `--disable-extensions-except=${EXTENSION_DIST_DIR}`,
      `--load-extension=${EXTENSION_DIST_DIR}`,
      "--no-first-run",
      "--no-default-browser-check"
    ]

    if (process.env.CI) {
      launchArgs.push("--no-sandbox")
    }

    const context = await chromium.launchPersistentContext(userDataDir, {
      channel: "chromium",
      headless: !isHeaded,
      viewport: { width: 1280, height: 800 },
      args: launchArgs
    })

    try {
      await use(context)
    } finally {
      await context.close()
      fs.rmSync(userDataDir, { recursive: true, force: true })
    }
  },

  serviceWorker: async ({ context }, use) => {
    let [worker] = context.serviceWorkers()
    if (!worker) {
      worker = await context.waitForEvent("serviceworker", { timeout: 15_000 })
    }
    await use(worker)
  },

  extensionId: async ({ serviceWorker }, use) => {
    const url = serviceWorker.url()
    const match = url.match(/^chrome-extension:\/\/([^/]+)\//)
    if (!match?.[1]) {
      throw new Error(`Could not extract extension ID from worker URL: ${url}`)
    }
    await use(match[1])
  },

  openPopup: async ({ context, extensionId }, use) => {
    await use(async () => {
      const page = await context.newPage()
      await page.goto(`chrome-extension://${extensionId}/popup.html`)
      await page.waitForLoadState("domcontentloaded")
      return page
    })
  },

  openOptions: async ({ context, extensionId }, use) => {
    await use(async (hash = "") => {
      const page = await context.newPage()
      const normalizedHash = hash
        ? hash.startsWith("#")
          ? hash
          : `#${hash}`
        : ""
      await page.goto(
        `chrome-extension://${extensionId}/options.html${normalizedHash}`
      )
      await page.waitForLoadState("domcontentloaded")
      return page
    })
  }
})

export { expect } from "@playwright/test"
