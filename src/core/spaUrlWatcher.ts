export interface NavigationLike {
  addEventListener: (
    type: "currententrychange",
    listener: EventListener
  ) => void
  removeEventListener: (
    type: "currententrychange",
    listener: EventListener
  ) => void
}

export interface SpaUrlWatcherWindow {
  location: { readonly href: string }
  navigation?: NavigationLike
  addEventListener: (type: string, listener: EventListener) => void
  removeEventListener: (type: string, listener: EventListener) => void
  setInterval: (handler: () => void, timeout: number) => number
  clearInterval: (id: number) => void
}

export interface SpaUrlWatcherDocument {
  readonly hidden: boolean
  addEventListener: (type: string, listener: EventListener) => void
  removeEventListener: (type: string, listener: EventListener) => void
}

export interface CreateSpaUrlWatcherOptions {
  onUrlChange: (nextUrl: string) => void
  pollIntervalMs?: number
  win?: SpaUrlWatcherWindow
  doc?: SpaUrlWatcherDocument
}

export interface SpaUrlWatcher {
  start: () => void
  stop: () => void
  setActive: (active: boolean) => void
  syncUrl: (url?: string) => void
  isActive: () => boolean
}

const DEFAULT_POLL_INTERVAL_MS = 1000

/**
 * Creates a hybrid SPA URL watcher:
 * - Uses Navigation API (`currententrychange`) + `popstate`/`hashchange` when available (0ms, no polling).
 * - Falls back to `popstate`/`hashchange` + visibility-aware `setInterval` on browsers without Navigation API (e.g. Firefox).
 */
export function createSpaUrlWatcher({
  onUrlChange,
  pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
  win = window as unknown as SpaUrlWatcherWindow,
  doc = document
}: CreateSpaUrlWatcherOptions): SpaUrlWatcher {
  let active = false
  let lastUrl = win.location.href
  let pollTimer: number | null = null
  let usingNavigationApi = false

  const checkUrl = (): void => {
    const currentUrl = win.location.href
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl
      onUrlChange(currentUrl)
    }
  }

  const handleNavigationEvent: EventListener = () => {
    checkUrl()
  }

  const stopPolling = (): void => {
    if (pollTimer !== null) {
      win.clearInterval(pollTimer)
      pollTimer = null
    }
  }

  const startPolling = (): void => {
    if (pollTimer !== null || doc.hidden) return
    pollTimer = win.setInterval(checkUrl, pollIntervalMs)
  }

  const handleVisibilityChange: EventListener = () => {
    if (doc.hidden) {
      stopPolling()
    } else {
      checkUrl()
      startPolling()
    }
  }

  const start = (): void => {
    if (active) return
    active = true
    lastUrl = win.location.href

    win.addEventListener("popstate", handleNavigationEvent)
    win.addEventListener("hashchange", handleNavigationEvent)

    if (win.navigation && typeof win.navigation.addEventListener === "function") {
      usingNavigationApi = true
      win.navigation.addEventListener("currententrychange", handleNavigationEvent)
      return
    }

    usingNavigationApi = false
    doc.addEventListener("visibilitychange", handleVisibilityChange)
    startPolling()
  }

  const stop = (): void => {
    if (!active) return
    active = false

    win.removeEventListener("popstate", handleNavigationEvent)
    win.removeEventListener("hashchange", handleNavigationEvent)

    if (usingNavigationApi && win.navigation) {
      win.navigation.removeEventListener(
        "currententrychange",
        handleNavigationEvent
      )
    } else {
      doc.removeEventListener("visibilitychange", handleVisibilityChange)
      stopPolling()
    }
    usingNavigationApi = false
  }

  const setActive = (shouldBeActive: boolean): void => {
    if (shouldBeActive) {
      start()
    } else {
      stop()
    }
  }

  const syncUrl = (url = win.location.href): void => {
    lastUrl = url
  }

  return {
    start,
    stop,
    setActive,
    syncUrl,
    isActive: () => active
  }
}
