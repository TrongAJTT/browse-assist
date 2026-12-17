import { beforeEach, describe, expect, it, vi } from "vitest"

import { MESSAGE_TYPES } from "~core/constants"

const sendToActiveTabMock = vi.fn().mockResolvedValue(undefined)

vi.mock("~core/messaging", () => ({
  MESSAGE_TYPES,
  sendToActiveTab: (...args: unknown[]) => sendToActiveTabMock(...args)
}))

import { initColorPickerBackground } from "../background"

describe("color-picker background listener", () => {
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

  it("dispatches TRIGGER_COLOR_PICKER to active tab when toggle_color_picker command fires", async () => {
    await initColorPickerBackground()
    expect(commandListeners).toHaveLength(1)

    commandListeners[0]("toggle_color_picker")
    expect(sendToActiveTabMock).toHaveBeenCalledWith(
      MESSAGE_TYPES.TRIGGER_COLOR_PICKER
    )
  })

  it("ignores unrelated commands", async () => {
    await initColorPickerBackground()

    commandListeners[0]("toggle_quick_hub")
    expect(sendToActiveTabMock).not.toHaveBeenCalled()
  })
})
