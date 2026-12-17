/**
 * Super Drag - Background Service Worker Logic
 * Handles tab creation, window splitting, new windows, and search queries.
 */

import { cleanUrl } from "~core/linkUtils"
import { MESSAGE_TYPES } from "~core/messaging"
import { extensionStorage } from "~core/storage"
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type FeatureSettings,
  type SuperDragAction
} from "~core/types"
import { extractUrlFromText } from "./urlDetect"

export interface SuperDragMessage {
  type?: string
  action?: SuperDragAction
  targetType?: "text" | "link" | "image"
  payload?: string
}

/**
 * Resolves a target URL from payload, detected text-as-URL, or search query.
 */
function resolveUrl(
  targetType: "text" | "link" | "image",
  payload: string,
  detectedTextUrl?: string | null
): string {
  if (targetType === "text") {
    if (detectedTextUrl) {
      return cleanUrl(detectedTextUrl)
    }
    return `https://www.google.com/search?q=${encodeURIComponent(payload)}`
  }
  return cleanUrl(payload)
}

/**
 * Opens a URL in a new window with optional incognito or background focus.
 */
async function handleNewWindow(
  url: string,
  options: { incognito?: boolean; focused?: boolean }
): Promise<void> {
  const { incognito = false, focused = true } = options

  if (incognito) {
    const isAllowed = await new Promise<boolean>((resolve) => {
      if (chrome.extension?.isAllowedIncognitoAccess) {
        chrome.extension.isAllowedIncognitoAccess(resolve)
      } else {
        resolve(false)
      }
    })

    if (!isAllowed) {
      console.warn("Browse Assist: Extension not allowed in incognito mode.")
      // Fallback to active tab
      chrome.tabs.create({ url, active: true })
      return
    }
  }

  try {
    await chrome.windows.create({
      url,
      incognito,
      focused
    })
  } catch (err) {
    console.warn("Browse Assist: Failed to create window, falling back to tab", err)
    chrome.tabs.create({ url, active: focused })
  }
}

/**
 * Central dispatcher for Super Drag actions.
 */
async function executeSuperDragAction(
  action: SuperDragAction,
  targetType: "text" | "link" | "image",
  rawPayload: string,
  senderTab?: chrome.tabs.Tab
): Promise<void> {
  if (action === "none") return

  const detectedTextUrl =
    targetType === "text" ? extractUrlFromText(rawPayload) : null

  if (
    targetType === "text" &&
    !detectedTextUrl &&
    (action === "open_bg_tab" || action === "open_active_tab") &&
    chrome.search?.query
  ) {
    try {
      await chrome.search.query({
        text: rawPayload,
        disposition: "NEW_TAB"
      })
      if (action === "open_bg_tab" && senderTab?.id) {
        await chrome.tabs.update(senderTab.id, { active: true }).catch(() => {})
      }
      return
    } catch {
      // Fallback to Google search URL below if search.query fails
    }
  }

  const url = resolveUrl(targetType, rawPayload, detectedTextUrl)

  switch (action) {
    case "open_bg_tab": {
      let targetIndex: number | undefined
      if (senderTab && typeof senderTab.index === "number") {
        targetIndex = senderTab.index + 1
      }
      chrome.tabs.create({ url, active: false, index: targetIndex })
      break
    }
    case "open_active_tab": {
      let targetIndex: number | undefined
      if (senderTab && typeof senderTab.index === "number") {
        targetIndex = senderTab.index + 1
      }
      chrome.tabs.create({ url, active: true, index: targetIndex })
      break
    }
    case "open_window_active":
      await handleNewWindow(url, { focused: true })
      break
    case "open_incognito_active":
      await handleNewWindow(url, { incognito: true, focused: true })
      break
    case "search_image": {
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        break
      }
      const lensUrl = `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(url)}`
      let targetIndex: number | undefined
      if (senderTab && typeof senderTab.index === "number") {
        targetIndex = senderTab.index + 1
      }
      chrome.tabs.create({ url: lensUrl, active: true, index: targetIndex })
      break
    }
    default:
      chrome.tabs.create({ url, active: false })
      break
  }
}

/**
 * Runtime message listener for Super Drag actions.
 */
function onMessageListener(
  message: SuperDragMessage,
  sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): boolean | void {
  if (message?.type !== MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION) {
    return
  }

  extensionStorage
    .get<FeatureSettings>(STORAGE_KEYS.SETTINGS)
    .then(async (settings) => {
      const isMasterEnabled = settings?.superDrag ?? DEFAULT_SETTINGS.superDrag
      if (!isMasterEnabled) {
        sendResponse({ success: false, reason: "disabled" })
        return
      }

      const action = message.action
      const targetType = message.targetType ?? "text"
      const payload = message.payload ?? ""

      if (action && payload) {
        await executeSuperDragAction(action, targetType, payload, sender.tab)
        sendResponse({ success: true })
      } else {
        sendResponse({ success: false, error: "Missing action or payload" })
      }
    })
    .catch((err) => {
      console.warn("Browse Assist: Failed to execute Super Drag action", err)
      sendResponse({ success: false, error: String(err) })
    })

  return true // Async response
}

/**
 * Initializes Super Drag background message listeners.
 */
export async function initSuperDragBackground(): Promise<void> {
  if (typeof chrome === "undefined" || !chrome.runtime?.onMessage) return

  if (!chrome.runtime.onMessage.hasListener(onMessageListener)) {
    chrome.runtime.onMessage.addListener(onMessageListener)
  }
}
