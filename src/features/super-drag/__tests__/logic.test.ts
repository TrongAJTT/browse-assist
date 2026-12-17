import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { mockSendToBackground, mockCopyToClipboard, mockShowCopiedFeedback } =
  vi.hoisted(() => ({
    mockSendToBackground: vi.fn().mockResolvedValue({ success: true }),
    mockCopyToClipboard: vi.fn().mockResolvedValue(true),
    mockShowCopiedFeedback: vi.fn()
  }))

vi.mock("~core/messaging", async () => {
  const actual =
    await vi.importActual<typeof import("~core/messaging")>("~core/messaging")
  return {
    ...actual,
    sendToBackground: mockSendToBackground
  }
})

vi.mock("~core/linkUtils", async () => {
  const actual =
    await vi.importActual<typeof import("~core/linkUtils")>("~core/linkUtils")
  return {
    ...actual,
    copyToClipboard: mockCopyToClipboard,
    showCopiedFeedback: mockShowCopiedFeedback
  }
})

import { MESSAGE_TYPES } from "~core/messaging"
import { DEFAULT_SUPER_DRAG_CONFIG } from "~core/types"
import {
  MAX_DRAG_DISTANCE,
  MIN_DRAG_DISTANCE,
  activate,
  deactivate,
  updateSuperDragConfig
} from "../logic"

function createDragEvent(
  type: string,
  clientX: number,
  clientY: number,
  dropEffect: DataTransfer["dropEffect"] = "copy"
): Event {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    clientX: number
    clientY: number
    dataTransfer: { dropEffect: DataTransfer["dropEffect"] }
  }
  event.clientX = clientX
  event.clientY = clientY
  event.dataTransfer = { dropEffect }
  return event
}

function mockSelectionText(text: string): void {
  vi.spyOn(window, "getSelection").mockReturnValue({
    toString: () => text
  } as unknown as Selection)
}

describe("super-drag content logic", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSendToBackground.mockResolvedValue({ success: true })
    mockCopyToClipboard.mockResolvedValue(true)
    document.body.innerHTML = ""
    activate({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      indicatorStyle: "none"
    })
  })

  afterEach(() => {
    deactivate()
    vi.restoreAllMocks()
  })

  it("ignores drag events originating from editable elements", () => {
    document.body.innerHTML = `<input id="txt" value="hello" />`
    const input = document.getElementById("txt")!

    input.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 200, 100))

    expect(mockSendToBackground).not.toHaveBeenCalled()
    expect(mockCopyToClipboard).not.toHaveBeenCalled()
  })

  it("ignores drags shorter than MIN_DRAG_DISTANCE", () => {
    document.body.innerHTML = `<a id="lnk" href="https://example.com">Link</a>`
    const link = document.getElementById("lnk")!

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(
      createDragEvent("dragend", 100 + MIN_DRAG_DISTANCE - 5, 100)
    )

    expect(mockSendToBackground).not.toHaveBeenCalled()
  })

  it("dispatches background action when dragging a hyperlink", () => {
    document.body.innerHTML = `<a id="lnk" href="https://example.com/docs?utm_source=x">Docs</a>`
    const link = document.getElementById("lnk")!

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 180, 100))

    expect(mockSendToBackground).toHaveBeenCalledWith(
      MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION,
      {
        action: DEFAULT_SUPER_DRAG_CONFIG.linkActions.right,
        targetType: "link",
        payload: "https://example.com/docs?utm_source=x"
      }
    )
  })

  it("executes copy_markdown directly in content script for links", async () => {
    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      indicatorStyle: "none",
      linkActions: {
        ...DEFAULT_SUPER_DRAG_CONFIG.linkActions,
        down: "copy_markdown"
      }
    })

    document.body.innerHTML = `<a id="lnk" href="https://example.com/p?fbclid=123">Read [Guide]</a>`
    const link = document.getElementById("lnk")!

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 100, 180))

    await vi.waitFor(() => {
      expect(mockCopyToClipboard).toHaveBeenCalledWith(
        "[Read Guide](https://example.com/p)"
      )
    })
    expect(mockShowCopiedFeedback).toHaveBeenCalledWith(
      "Copied Markdown",
      "[Read Guide](https://example.com/p)"
    )
  })

  it("dispatches search_image action when dragging an image", () => {
    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      openImages: true,
      indicatorStyle: "none",
      imageActions: {
        ...DEFAULT_SUPER_DRAG_CONFIG.imageActions,
        up: "search_image"
      }
    })

    document.body.innerHTML = `<img id="pic" src="https://example.com/photo.jpg" />`
    const img = document.getElementById("pic")!

    img.dispatchEvent(createDragEvent("dragstart", 200, 200))
    window.dispatchEvent(createDragEvent("dragend", 200, 130))

    expect(mockSendToBackground).toHaveBeenCalledWith(
      MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION,
      {
        action: "search_image",
        targetType: "image",
        payload: "https://example.com/photo.jpg"
      }
    )
  })

  it("applies custom indicatorOpacity to badge and radial indicators", () => {
    document.body.innerHTML = `<a id="lnk" href="https://example.com">Link</a>`
    const link = document.getElementById("lnk")!

    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      indicatorStyle: "badge",
      indicatorOpacity: 0.7
    })

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragover", 180, 100))

    const host = document.getElementById("browse-assist-super-drag-host")
    const badgeEl = host?.shadowRoot?.getElementById(
      "browse-assist-drag-indicator"
    )
    expect(badgeEl).not.toBeNull()
    expect(badgeEl!.style.opacity).toBe("0.7")

    window.dispatchEvent(createDragEvent("dragend", 180, 100))

    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      indicatorStyle: "radial",
      indicatorOpacity: 0.55
    })

    link.dispatchEvent(createDragEvent("dragstart", 200, 200))
    window.dispatchEvent(createDragEvent("dragover", 280, 200))

    const radialEl = host?.shadowRoot?.getElementById(
      "browse-assist-radial-indicator"
    )
    expect(radialEl).not.toBeNull()
    expect(radialEl!.style.opacity).toBe("0.55")
  })

  it("ignores drags on Text nodes inside contenteditable elements", () => {
    document.body.innerHTML = `<div id="editor" contenteditable="true">Hello world</div>`
    const editor = document.getElementById("editor")!
    const textNode = editor.firstChild!
    mockSelectionText("Hello")

    textNode.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 200, 100))

    expect(mockSendToBackground).not.toHaveBeenCalled()
  })

  it("cancels drag when Escape is pressed, dragged past MAX_DRAG_DISTANCE, or dropped on an input", () => {
    document.body.innerHTML = `<a id="lnk" href="https://example.com">Link</a><input id="box" />`
    const link = document.getElementById("lnk")!
    const box = document.getElementById("box")!

    // 1. Escape cancels session
    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
    window.dispatchEvent(createDragEvent("dragend", 180, 100))
    expect(mockSendToBackground).not.toHaveBeenCalled()

    // 2. Exceeding MAX_DRAG_DISTANCE cancels execution
    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(
      createDragEvent("dragend", 100 + MAX_DRAG_DISTANCE + 20, 100)
    )
    expect(mockSendToBackground).not.toHaveBeenCalled()

    // 3. Dropping onto an <input> cancels execution
    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    box.dispatchEvent(createDragEvent("drop", 180, 100))
    window.dispatchEvent(createDragEvent("dragend", 180, 100))
    expect(mockSendToBackground).not.toHaveBeenCalled()
  })

  it("ignores dragend at (0, 0) or with dropEffect 'none' after dragover", () => {
    document.body.innerHTML = `<a id="lnk" href="https://example.com">Link</a>`
    const link = document.getElementById("lnk")!

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 0, 0))
    expect(mockSendToBackground).not.toHaveBeenCalled()

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragover", 180, 100))
    window.dispatchEvent(createDragEvent("dragend", 180, 100, "none"))
    expect(mockSendToBackground).not.toHaveBeenCalled()
  })

  it("ignores non-navigable javascript: hyperlinks", () => {
    document.body.innerHTML = `<a id="lnk" href="javascript:void(0)">Action</a>`
    const link = document.getElementById("lnk")!

    link.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 180, 100))

    expect(mockSendToBackground).not.toHaveBeenCalled()
  })

  it("treats dragging an anchor wrapping an image as a link when target is not the img itself", () => {
    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      openImages: true,
      indicatorStyle: "none"
    })
    document.body.innerHTML = `<a id="lnk" href="https://example.com/item"><img src="https://example.com/thumb.jpg" /><span>Item</span></a>`
    const span = document.querySelector("#lnk span")!

    span.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragend", 180, 100))

    expect(mockSendToBackground).toHaveBeenCalledWith(
      MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION,
      {
        action: DEFAULT_SUPER_DRAG_CONFIG.linkActions.right,
        targetType: "link",
        payload: "https://example.com/item"
      }
    )
  })

  it("detects Text-as-URL and displays Link label on badge indicator without rebuilding identical innerHTML", () => {
    updateSuperDragConfig({
      ...DEFAULT_SUPER_DRAG_CONFIG,
      indicatorStyle: "badge"
    })
    document.body.innerHTML = `<p id="p">github.com/PlasmoHQ/plasmo</p>`
    const p = document.getElementById("p")!
    mockSelectionText("github.com/PlasmoHQ/plasmo")

    p.dispatchEvent(createDragEvent("dragstart", 100, 100))
    window.dispatchEvent(createDragEvent("dragover", 170, 100))

    const host = document.getElementById("browse-assist-super-drag-host")
    const badgeEl = host?.shadowRoot?.getElementById(
      "browse-assist-drag-indicator"
    )
    expect(badgeEl).not.toBeNull()
    expect(badgeEl!.textContent).toContain("Link")

    const firstChild = badgeEl!.firstElementChild
    window.dispatchEvent(createDragEvent("dragover", 180, 100))
    // Same renderKey should only reposition, preserving existing child DOM nodes
    expect(badgeEl!.firstElementChild).toBe(firstChild)

    window.dispatchEvent(createDragEvent("dragend", 180, 100))
    expect(mockSendToBackground).toHaveBeenCalledWith(
      MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION,
      {
        action: DEFAULT_SUPER_DRAG_CONFIG.textActions.right,
        targetType: "text",
        payload: "github.com/PlasmoHQ/plasmo"
      }
    )
  })
})
