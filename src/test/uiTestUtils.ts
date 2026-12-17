import { useEffect, useState } from "react"
import { vi } from "vitest"

type Listener = () => void

/**
 * Shared in-memory reactive store backing mocked `@plasmohq/storage` and
 * `@plasmohq/storage/hook` calls during React UI integration tests.
 */
class ReactiveMockStore {
  private values = new Map<string, unknown>()
  private listeners = new Map<string, Set<Listener>>()

  reset(initialEntries?: Record<string, unknown>): void {
    this.values.clear()
    if (initialEntries) {
      for (const [key, value] of Object.entries(initialEntries)) {
        this.values.set(key, structuredClone(value))
      }
    }
    this.notifyAll()
  }

  get<T>(key: string, fallback?: T): T {
    if (this.values.has(key)) {
      return this.values.get(key) as T
    }
    return fallback as T
  }

  set<T>(
    key: string,
    nextValueOrUpdater: T | ((prev: T | undefined) => T),
    fallback?: T
  ): T {
    const prev = this.values.has(key)
      ? (this.values.get(key) as T)
      : fallback
    const next =
      typeof nextValueOrUpdater === "function"
        ? (nextValueOrUpdater as (prev: T | undefined) => T)(prev)
        : nextValueOrUpdater
    this.values.set(key, next)
    this.notifyKey(key)
    return next
  }

  remove(key: string): void {
    this.values.delete(key)
    this.notifyKey(key)
  }

  subscribe(key: string, listener: Listener): () => void {
    let set = this.listeners.get(key)
    if (!set) {
      set = new Set()
      this.listeners.set(key, set)
    }
    set.add(listener)
    return () => {
      set?.delete(listener)
    }
  }

  private notifyKey(key: string): void {
    const set = this.listeners.get(key)
    if (!set) return
    for (const listener of set) {
      listener()
    }
  }

  private notifyAll(): void {
    for (const set of this.listeners.values()) {
      for (const listener of set) {
        listener()
      }
    }
  }
}

export const testStorageStore = new ReactiveMockStore()

export class MockPlasmoStorage {
  async get<T>(key: string): Promise<T | undefined> {
    return testStorageStore.get<T | undefined>(key, undefined)
  }

  async set<T>(key: string, value: T): Promise<void> {
    testStorageStore.set(key, value)
  }

  async remove(key: string): Promise<void> {
    testStorageStore.remove(key)
  }

  watch(): boolean {
    return true
  }
}

export function useMockStorage<T>(
  key: string,
  defaultValue?: T
): [
  T,
  (next: T | ((prev: T | undefined) => T)) => Promise<void>,
  { isLoading: boolean }
] {
  const [, setTick] = useState(0)

  useEffect(() => {
    return testStorageStore.subscribe(key, () => {
      setTick((n) => n + 1)
    })
  }, [key])

  const value = testStorageStore.get<T>(key, defaultValue)

  const setValue = async (next: T | ((prev: T | undefined) => T)) => {
    testStorageStore.set(key, next, defaultValue)
  }

  return [value, setValue, { isLoading: false }]
}

export interface ChromeMockOptions {
  activeTabUrl?: string
  commands?: Array<{ name: string; shortcut?: string; description?: string }>
}

export function installChromeMock(options: ChromeMockOptions = {}) {
  const activeTabUrl = options.activeTabUrl ?? "https://example.com/article"
  const commands = options.commands ?? [
    { name: "toggle_allow_right_click", shortcut: "Alt+R" },
    { name: "toggle_picture_in_picture", shortcut: "Alt+P" },
    { name: "toggle_element_toys", shortcut: "Alt+Shift+Z" },
    { name: "toggle_color_picker", shortcut: "Alt+Shift+C" },
    { name: "toggle_quick_hub", shortcut: "" }
  ]

  const runtimeSendMessage = vi.fn().mockResolvedValue(undefined)
  const tabsQuery = vi.fn((_query: unknown, cb?: (tabs: unknown[]) => void) => {
    const result = [
      {
        id: 1,
        url: activeTabUrl,
        title: "Example Page",
        active: true
      }
    ]
    if (cb) cb(result)
    return Promise.resolve(result)
  })
  const tabsSendMessage = vi.fn(
    (_tabId: number, _msg: unknown, cb?: (res: { active: boolean }) => void) => {
      const res = { active: false }
      if (cb) cb(res)
      return Promise.resolve(res)
    }
  )
  const tabsCreate = vi.fn().mockResolvedValue({ id: 2 })
  const commandsGetAll = vi.fn((cb?: (cmds: typeof commands) => void) => {
    if (cb) cb(commands)
    return Promise.resolve(commands)
  })
  const storageClear = vi.fn().mockResolvedValue(undefined)

  vi.stubGlobal("chrome", {
    runtime: {
      id: "test-extension-id",
      lastError: undefined,
      getURL: (p: string) => `chrome-extension://test-extension-id/${p}`,
      sendMessage: runtimeSendMessage
    },
    tabs: {
      query: tabsQuery,
      sendMessage: tabsSendMessage,
      create: tabsCreate
    },
    commands: {
      getAll: commandsGetAll
    },
    storage: {
      sync: { clear: storageClear, get: vi.fn(), set: vi.fn() },
      local: { clear: storageClear, get: vi.fn(), set: vi.fn() }
    }
  })

  return {
    runtimeSendMessage,
    tabsQuery,
    tabsSendMessage,
    tabsCreate,
    commandsGetAll,
    storageClear
  }
}
