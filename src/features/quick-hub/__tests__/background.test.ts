import { beforeEach, describe, expect, it, vi } from "vitest"

import { MESSAGE_TYPES } from "~core/constants"

const sendToActiveTabMock = vi.fn().mockResolvedValue(undefined)

vi.mock("~core/messaging", () => ({
  MESSAGE_TYPES,
  sendToActiveTab: (...args: unknown[]) => sendToActiveTabMock(...args)
}))

import { initQuickHubBackground } from "../background"

describe("quick-hub background listener", () => {
  let commandListeners: Array<(command: string) => void> = []

  beforeEach(() => {
    vi.clearAllMocks()
    commandListeners = []

    vi.stubGlobal("chrome", {
      commands: {
        onCommand: {
          addListener: (cb: (command: string) => void) => {
            commandListeners.push(cb)
          }
        }
      }
    })
  })

  it("dispatches TOGGLE_QUICK_HUB to active tab when toggle_quick_hub command fires", async () => {
    await initQuickHubBackground()
    expect(commandListeners).toHaveLength(1)

    commandListeners[0]("toggle_quick_hub")
    expect(sendToActiveTabMock).toHaveBeenCalledWith(
      MESSAGE_TYPES.TOGGLE_QUICK_HUB
    )
  })

  it("ignores unrelated commands", async () => {
    await initQuickHubBackground()

    commandListeners[0]("toggle_allow_right_click")
    expect(sendToActiveTabMock).not.toHaveBeenCalled()
  })
})
