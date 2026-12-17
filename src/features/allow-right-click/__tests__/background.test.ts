import { beforeEach, describe, expect, it, vi } from "vitest"

import { MESSAGE_TYPES } from "~core/constants"

const sendToActiveTabMock = vi.fn().mockResolvedValue(undefined)

vi.mock("~core/messaging", () => ({
  MESSAGE_TYPES,
  sendToActiveTab: (...args: unknown[]) => sendToActiveTabMock(...args)
}))

import { initAllowRightClickBackground } from "../background"

describe("allow-right-click background listener", () => {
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

  it("dispatches TOGGLE_RIGHT_CLICK_SHORTCUT to active tab when toggle_allow_right_click command fires", async () => {
    await initAllowRightClickBackground()
    expect(commandListeners).toHaveLength(1)

    commandListeners[0]("toggle_allow_right_click")
    expect(sendToActiveTabMock).toHaveBeenCalledWith(
      MESSAGE_TYPES.TOGGLE_RIGHT_CLICK_SHORTCUT
    )
  })

  it("ignores unrelated commands", async () => {
    await initAllowRightClickBackground()

    commandListeners[0]("toggle_color_picker")
    expect(sendToActiveTabMock).not.toHaveBeenCalled()
  })
})
