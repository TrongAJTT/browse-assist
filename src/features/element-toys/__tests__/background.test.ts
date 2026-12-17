import { beforeEach, describe, expect, it, vi } from "vitest"

import { MESSAGE_TYPES } from "~core/constants"

const sendToActiveTabMock = vi.fn().mockResolvedValue(undefined)

vi.mock("~core/messaging", () => ({
  MESSAGE_TYPES,
  sendToActiveTab: (...args: unknown[]) => sendToActiveTabMock(...args)
}))

vi.mock("~core/popupHelper", () => ({
  openExtensionPopup: vi.fn().mockResolvedValue(undefined)
}))

import { initElementToysBackground } from "../background"

describe("element-toys background listener", () => {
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
      },
      runtime: {
        onMessage: {
          addListener: vi.fn()
        }
      }
    })
  })

  it("dispatches TRIGGER_ELEMENT_TOYS to active tab when toggle_element_toys command fires", async () => {
    await initElementToysBackground()
    expect(commandListeners).toHaveLength(1)

    commandListeners[0]("toggle_element_toys")
    expect(sendToActiveTabMock).toHaveBeenCalledWith(
      MESSAGE_TYPES.TRIGGER_ELEMENT_TOYS
    )
  })

  it("ignores unrelated commands", async () => {
    await initElementToysBackground()

    commandListeners[0]("toggle_picture_in_picture")
    expect(sendToActiveTabMock).not.toHaveBeenCalled()
  })
})
