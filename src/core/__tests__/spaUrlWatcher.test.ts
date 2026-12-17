import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  createSpaUrlWatcher,
  type NavigationLike,
  type SpaUrlWatcherDocument,
  type SpaUrlWatcherWindow
} from "../spaUrlWatcher"

function createMockEventTarget() {
  const listeners = new Map<string, Set<EventListener>>()
  return {
    addEventListener(type: string, listener: EventListener) {
      let set = listeners.get(type)
      if (!set) {
        set = new Set()
        listeners.set(type, set)
      }
      set.add(listener)
    },
    removeEventListener(type: string, listener: EventListener) {
      listeners.get(type)?.delete(listener)
    },
    emit(type: string) {
      const event = new Event(type)
      for (const listener of listeners.get(type) ?? []) {
        listener(event)
      }
    },
    listenerCount(type: string): number {
      return listeners.get(type)?.size ?? 0
    }
  }
}

function createFakeEnv(options: {
  initialUrl?: string
  withNavigationApi?: boolean
  hidden?: boolean
}) {
  let href = options.initialUrl ?? "https://example.com/home"
  let hidden = options.hidden ?? false

  const winTarget = createMockEventTarget()
  const docTarget = createMockEventTarget()
  const navTarget = createMockEventTarget()

  const setIntervalSpy = vi.fn(
    (handler: () => void, timeout: number) =>
      window.setInterval(handler, timeout)
  )
  const clearIntervalSpy = vi.fn((id: number) => {
    window.clearInterval(id)
  })

  const navigation: NavigationLike | undefined = options.withNavigationApi
    ? {
        addEventListener: (type, listener) =>
          navTarget.addEventListener(type, listener),
        removeEventListener: (type, listener) =>
          navTarget.removeEventListener(type, listener)
      }
    : undefined

  const win: SpaUrlWatcherWindow = {
    location: {
      get href() {
        return href
      }
    },
    navigation,
    addEventListener: (type, listener) =>
      winTarget.addEventListener(type, listener),
    removeEventListener: (type, listener) =>
      winTarget.removeEventListener(type, listener),
    setInterval: setIntervalSpy,
    clearInterval: clearIntervalSpy
  }

  const doc: SpaUrlWatcherDocument = {
    get hidden() {
      return hidden
    },
    addEventListener: (type, listener) =>
      docTarget.addEventListener(type, listener),
    removeEventListener: (type, listener) =>
      docTarget.removeEventListener(type, listener)
  }

  return {
    win,
    doc,
    winTarget,
    docTarget,
    navTarget,
    setIntervalSpy,
    clearIntervalSpy,
    setHref(nextUrl: string) {
      href = nextUrl
    },
    setHidden(nextHidden: boolean) {
      hidden = nextHidden
      docTarget.emit("visibilitychange")
    }
  }
}

describe("createSpaUrlWatcher", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("uses Navigation API without polling when window.navigation is available", () => {
    const env = createFakeEnv({ withNavigationApi: true })
    const onUrlChange = vi.fn()
    const watcher = createSpaUrlWatcher({
      onUrlChange,
      win: env.win,
      doc: env.doc
    })

    watcher.start()

    expect(watcher.isActive()).toBe(true)
    expect(env.setIntervalSpy).not.toHaveBeenCalled()
    expect(env.navTarget.listenerCount("currententrychange")).toBe(1)
    expect(env.winTarget.listenerCount("popstate")).toBe(1)
    expect(env.winTarget.listenerCount("hashchange")).toBe(1)

    // Silent URL change without event does not trigger polling
    env.setHref("https://example.com/posts/1")
    vi.advanceTimersByTime(5000)
    expect(onUrlChange).not.toHaveBeenCalled()

    // Navigation API event triggers immediately and deduplicates duplicate events
    env.navTarget.emit("currententrychange")
    env.winTarget.emit("popstate")
    expect(onUrlChange).toHaveBeenCalledTimes(1)
    expect(onUrlChange).toHaveBeenCalledWith("https://example.com/posts/1")

    watcher.stop()
    expect(watcher.isActive()).toBe(false)
    expect(env.navTarget.listenerCount("currententrychange")).toBe(0)
    expect(env.winTarget.listenerCount("popstate")).toBe(0)
    expect(env.winTarget.listenerCount("hashchange")).toBe(0)
  })

  it("falls back to popstate, hashchange, and polling when Navigation API is unavailable", () => {
    const env = createFakeEnv({ withNavigationApi: false })
    const onUrlChange = vi.fn()
    const watcher = createSpaUrlWatcher({
      onUrlChange,
      pollIntervalMs: 1000,
      win: env.win,
      doc: env.doc
    })

    watcher.start()
    expect(env.setIntervalSpy).toHaveBeenCalledTimes(1)

    // popstate fires immediately
    env.setHref("https://example.com/page-a")
    env.winTarget.emit("popstate")
    expect(onUrlChange).toHaveBeenCalledTimes(1)
    expect(onUrlChange).toHaveBeenLastCalledWith("https://example.com/page-a")

    // hashchange fires immediately
    env.setHref("https://example.com/page-a#section")
    env.winTarget.emit("hashchange")
    expect(onUrlChange).toHaveBeenCalledTimes(2)
    expect(onUrlChange).toHaveBeenLastCalledWith(
      "https://example.com/page-a#section"
    )

    // Silent pushState detected by fallback polling
    env.setHref("https://example.com/page-b")
    vi.advanceTimersByTime(999)
    expect(onUrlChange).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(1)
    expect(onUrlChange).toHaveBeenCalledTimes(3)
    expect(onUrlChange).toHaveBeenLastCalledWith("https://example.com/page-b")

    watcher.stop()
    expect(env.clearIntervalSpy).toHaveBeenCalledTimes(1)
    expect(env.docTarget.listenerCount("visibilitychange")).toBe(0)
  })

  it("pauses fallback polling while document is hidden and checks immediately on return", () => {
    const env = createFakeEnv({ withNavigationApi: false, hidden: false })
    const onUrlChange = vi.fn()
    const watcher = createSpaUrlWatcher({
      onUrlChange,
      pollIntervalMs: 1000,
      win: env.win,
      doc: env.doc
    })

    watcher.start()
    expect(env.setIntervalSpy).toHaveBeenCalledTimes(1)

    // Hide tab -> stops polling
    env.setHidden(true)
    expect(env.clearIntervalSpy).toHaveBeenCalledTimes(1)

    // URL changes while hidden -> no callback during hidden state
    env.setHref("https://example.com/while-hidden")
    vi.advanceTimersByTime(5000)
    expect(onUrlChange).not.toHaveBeenCalled()

    // Show tab -> checks immediately and restarts polling
    env.setHidden(false)
    expect(onUrlChange).toHaveBeenCalledTimes(1)
    expect(onUrlChange).toHaveBeenCalledWith("https://example.com/while-hidden")
    expect(env.setIntervalSpy).toHaveBeenCalledTimes(2)

    watcher.stop()
  })

  it("does not start polling if created while document is already hidden", () => {
    const env = createFakeEnv({ withNavigationApi: false, hidden: true })
    const onUrlChange = vi.fn()
    const watcher = createSpaUrlWatcher({
      onUrlChange,
      win: env.win,
      doc: env.doc
    })

    watcher.start()
    expect(env.setIntervalSpy).not.toHaveBeenCalled()

    env.setHref("https://example.com/new-route")
    env.setHidden(false)
    expect(onUrlChange).toHaveBeenCalledTimes(1)
    expect(env.setIntervalSpy).toHaveBeenCalledTimes(1)

    watcher.stop()
  })

  it("supports idempotent setActive toggling and syncUrl baseline updates", () => {
    const env = createFakeEnv({ withNavigationApi: true })
    const onUrlChange = vi.fn()
    const watcher = createSpaUrlWatcher({
      onUrlChange,
      win: env.win,
      doc: env.doc
    })

    watcher.setActive(false)
    expect(watcher.isActive()).toBe(false)

    watcher.setActive(true)
    watcher.setActive(true)
    expect(watcher.isActive()).toBe(true)
    expect(env.navTarget.listenerCount("currententrychange")).toBe(1)

    // syncUrl prevents redundant notification if caller already evaluated the new URL
    env.setHref("https://example.com/synced")
    watcher.syncUrl("https://example.com/synced")
    env.navTarget.emit("currententrychange")
    expect(onUrlChange).not.toHaveBeenCalled()

    watcher.setActive(false)
    expect(watcher.isActive()).toBe(false)
    expect(env.navTarget.listenerCount("currententrychange")).toBe(0)
  })
})
