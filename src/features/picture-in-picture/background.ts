/**
 * Universal Picture-in-Picture - Background Service Worker Logic
 * Handles global badge indicator ("PiP"), tab title tooltips,
 * chrome.commands routing, and tracking the single active PiP tab
 * with chrome.storage.session persistence across MV3 service worker restarts.
 */

import { t } from "~core/i18n"
import { MESSAGE_TYPES, sendToActiveTab, sendToTab } from "~core/messaging"
import { extensionStorage } from "~core/storage"
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type FeatureSettings,
  type PictureInPictureConfig
} from "~core/types"

export interface ActivePiPSession {
  tabId: number
  title: string
}

const PIP_SESSION_STORAGE_KEY = "browse_assist_active_pip_session"

let activeSession: ActivePiPSession | null = null

function getSessionStorageArea(): chrome.storage.StorageArea | undefined {
  if (typeof chrome === "undefined") return undefined
  return chrome.storage?.session
}

async function persistActiveSession(
  session: ActivePiPSession | null
): Promise<void> {
  activeSession = session
  const sessionArea = getSessionStorageArea()
  if (!sessionArea) return

  try {
    if (session) {
      await sessionArea.set({ [PIP_SESSION_STORAGE_KEY]: session })
    } else {
      await sessionArea.remove(PIP_SESSION_STORAGE_KEY)
    }
  } catch {
    // Ignore session storage errors in unsupported contexts
  }
}

async function resolveActiveSession(): Promise<ActivePiPSession | null> {
  if (activeSession) return activeSession

  const sessionArea = getSessionStorageArea()
  if (!sessionArea) return null

  try {
    const result = await sessionArea.get(PIP_SESSION_STORAGE_KEY)
    const stored = result?.[PIP_SESSION_STORAGE_KEY] as
      | ActivePiPSession
      | undefined
    if (!stored || typeof stored.tabId !== "number") {
      return null
    }

    // Verify the hosting tab still exists after SW wakeup
    try {
      const tab = await chrome.tabs.get(stored.tabId)
      if (tab?.id) {
        activeSession = stored
        return stored
      }
    } catch {
      // Tab closed while SW was inactive; fall through to cleanup
    }

    await persistActiveSession(null)
    await updateBadge(false)
    return null
  } catch {
    return activeSession
  }
}

/**
 * Updates extension action badge for Picture-in-Picture.
 */
async function updateBadge(isPip: boolean, title?: string): Promise<void> {
  const settings = await extensionStorage.get<FeatureSettings>(
    STORAGE_KEYS.SETTINGS
  )
  const isMasterEnabled =
    settings?.pictureInPicture ?? DEFAULT_SETTINGS.pictureInPicture
  const config: PictureInPictureConfig =
    settings?.pictureInPictureConfig ?? DEFAULT_SETTINGS.pictureInPictureConfig

  if (!isMasterEnabled || !config.showBadge || !isPip) {
    await chrome.action.setBadgeText({ text: "" })
    await chrome.action.setTitle({ title: t("common.appName") })
    return
  }

  await chrome.action.setBadgeText({ text: "PiP" })
  await chrome.action.setBadgeBackgroundColor({ color: "#6366f1" }) // Indigo
  if (title) {
    await chrome.action.setTitle({
      title: t("features.pictureInPicture.background.playing", { title })
    })
  }
}

/**
 * Focuses the tab currently running Picture-in-Picture.
 */
export async function focusPiPTab(): Promise<boolean> {
  const session = await resolveActiveSession()
  if (!session) return false

  try {
    const tab = await chrome.tabs.get(session.tabId)
    if (tab && tab.id) {
      if (typeof tab.windowId === "number") {
        await chrome.windows.update(tab.windowId, { focused: true })
      }
      await chrome.tabs.update(tab.id, { active: true })
      return true
    }
  } catch {
    await persistActiveSession(null)
    await updateBadge(false)
  }

  return false
}

/**
 * Sends a message to the active PiP tab to exit PiP.
 */
export async function closeActivePiP(): Promise<void> {
  const session = await resolveActiveSession()
  if (!session) return

  await sendToTab(session.tabId, MESSAGE_TYPES.EXIT_PICTURE_IN_PICTURE)

  await persistActiveSession(null)
  await updateBadge(false)
}

/**
 * Message listener for PiP events across tabs and popup queries.
 */
function onMessageListener(
  message: { action?: string; type?: string; isPip?: boolean; title?: string },
  sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): boolean | void {
  const msgType = message?.type || message?.action

  if (msgType === MESSAGE_TYPES.PIP_STATUS_CHANGED) {
    if (message.isPip && sender.tab?.id) {
      const nextSession: ActivePiPSession = {
        tabId: sender.tab.id,
        title:
          message.title ||
          sender.tab.title ||
          t("features.pictureInPicture.background.untitledVideo")
      }
      persistActiveSession(nextSession)
        .then(() => updateBadge(true, nextSession.title))
        .catch(() => {})
    } else if (sender.tab?.id) {
      resolveActiveSession()
        .then((session) => {
          if (session?.tabId === sender.tab?.id) {
            return persistActiveSession(null).then(() => updateBadge(false))
          }
        })
        .catch(() => {})
    }
    sendResponse({ ok: true })
    return true
  }

  if (msgType === MESSAGE_TYPES.GET_ACTIVE_PIP_SESSION) {
    resolveActiveSession()
      .then((session) => sendResponse({ session }))
      .catch(() => sendResponse({ session: activeSession }))
    return true
  }

  if (msgType === MESSAGE_TYPES.FOCUS_PIP_TAB) {
    focusPiPTab()
      .then((success) => sendResponse({ ok: success }))
      .catch(() => sendResponse({ ok: false }))
    return true
  }

  if (msgType === MESSAGE_TYPES.CLOSE_PIP) {
    closeActivePiP()
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }))
    return true
  }
}

/**
 * Clears PiP session if the hosting tab is closed or reloaded.
 */
function onTabRemovedListener(tabId: number): void {
  resolveActiveSession()
    .then((session) => {
      if (session && session.tabId === tabId) {
        return persistActiveSession(null).then(() => updateBadge(false))
      }
    })
    .catch(() => {})
}

/**
 * Listens for the browser shortcut defined in manifest commands.
 */
function onCommandListener(command: string): void {
  if (command === "toggle_picture_in_picture") {
    sendToActiveTab(MESSAGE_TYPES.TOGGLE_PICTURE_IN_PICTURE).catch(() => {})
  }
}

/**
 * Initializes the Picture-in-Picture background listeners.
 */
export async function initPictureInPictureBackground(): Promise<void> {
  activeSession = null

  chrome.runtime.onMessage.addListener(onMessageListener)
  chrome.tabs.onRemoved.addListener(onTabRemovedListener)
  chrome.commands.onCommand.addListener(onCommandListener)

  // Hydrate badge/session if recovering after MV3 service worker restart
  const recovered = await resolveActiveSession()
  if (recovered) {
    await updateBadge(true, recovered.title).catch(() => {})
  }

  // Watch storage: If pictureInPicture is turned off while a video is in PiP, close it immediately
  extensionStorage.watch({
    [STORAGE_KEYS.SETTINGS]: (change) => {
      const newSettings = change.newValue as FeatureSettings | undefined
      if (newSettings && !newSettings.pictureInPicture) {
        resolveActiveSession()
          .then((session) => {
            if (session) return closeActivePiP()
          })
          .catch(() => {})
      } else if (
        newSettings &&
        !newSettings.pictureInPictureConfig?.showBadge
      ) {
        chrome.action.setBadgeText({ text: "" }).catch(() => {})
      }
    }
  })
}
