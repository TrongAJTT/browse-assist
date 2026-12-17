import { describe, expect, it } from "vitest"

import { APP_INFO } from "~core/constants"
import {
  getCurrentLocale,
  resolveBrowserLocale,
  RUNTIME_LOCALE_TABLES,
  setLocale as setRuntimeLocale,
  t as tRuntime,
  translateFor as translateRuntimeFor
} from "~core/i18n"
import {
  ensureUiLocaleLoaded,
  loadUiDictionary,
  setLocale as setUiLocale,
  t as tUi,
  translateFor as translateUiFor
} from "~core/i18nUi"
import type { SupportedLocale } from "~core/types"
import { en, enRuntime, enUi } from "~locales/en"

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = []
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k
    if (typeof v === "string") {
      keys.push(full)
    } else if (v && typeof v === "object") {
      keys.push(...collectLeafKeys(v as Record<string, unknown>, full))
    }
  }
  return keys.sort()
}

function extractPlaceholders(str: string): string[] {
  return (str.match(/\{\{[^}]+\}\}/g) ?? []).sort()
}

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const val = path
    .split(".")
    .reduce<unknown>(
      (acc, part) =>
        acc && typeof acc === "object"
          ? (acc as Record<string, unknown>)[part]
          : undefined,
      obj
    )
  return typeof val === "string" ? val : ""
}

describe("i18n core (rosetta split runtime + lazy ui)", () => {
  it("resolves browser language tags accurately including Chinese variants", () => {
    expect(resolveBrowserLocale("vi-VN")).toBe("vi")
    expect(resolveBrowserLocale("en-US")).toBe("en")
    expect(resolveBrowserLocale("zh-TW")).toBe("zh_TW")
    expect(resolveBrowserLocale("zh-HK")).toBe("zh_TW")
    expect(resolveBrowserLocale("zh-MO")).toBe("zh_TW")
    expect(resolveBrowserLocale("zh-Hant")).toBe("zh_TW")
    expect(resolveBrowserLocale("zh-CN")).toBe("zh_CN")
    expect(resolveBrowserLocale("zh-Hans-SG")).toBe("zh_CN")
    expect(resolveBrowserLocale("ja-JP")).toBe("ja")
    expect(resolveBrowserLocale("pt-BR")).toBe("en")
  })

  it("switches locale and interpolates parameters in both runtime and UI i18n", async () => {
    expect(setRuntimeLocale("vi")).toBe("vi")
    expect(getCurrentLocale()).toBe("vi")
    expect(
      tRuntime("features.videoWheelControl.logic.frameStep", {
        sign: "+1",
        time: "0:12"
      })
    ).toBe("Khung +1 (0:12)")

    await ensureUiLocaleLoaded("vi")
    expect(setUiLocale("vi")).toBe("vi")
    expect(
      tUi("features.contextMenuActions.activeCount", { count: 4 })
    ).toBe("4/6 Đang bật")

    expect(setUiLocale("en")).toBe("en")
    expect(
      tUi("features.contextMenuActions.activeCount", { count: 4 })
    ).toBe("4/6 Active")
    expect(
      translateRuntimeFor("ja", "features.videoWheelControl.logic.frameStep", {
        sign: "+1",
        time: "0:12"
      })
    ).toBe("フレーム +1 (0:12)")
    expect(
      translateUiFor("en", "options.title")
    ).toBe(en.options.title)
    expect(getCurrentLocale()).toBe("en")
  })

  it("maintains 100% key parity, placeholder parity, and zero overlap across runtime and ui locales", async () => {
    const enRuntimeKeys = collectLeafKeys(
      enRuntime as unknown as Record<string, unknown>
    )
    const enUiKeys = collectLeafKeys(enUi as unknown as Record<string, unknown>)

    // Zero key duplication between runtime and UI dictionaries
    const runtimeKeySet = new Set(enRuntimeKeys)
    const overlap = enUiKeys.filter((k) => runtimeKeySet.has(k))
    expect(overlap).toEqual([])

    const runtimeEntries = Object.entries(RUNTIME_LOCALE_TABLES) as [
      SupportedLocale,
      Record<string, unknown>
    ][]

    expect(runtimeEntries.map(([code]) => code).sort()).toEqual([
      "de",
      "en",
      "es",
      "fr",
      "ja",
      "ko",
      "vi",
      "zh_CN",
      "zh_TW"
    ])

    for (const [localeCode, dict] of runtimeEntries) {
      const localeKeys = collectLeafKeys(dict)
      expect(localeKeys, `Runtime key parity mismatch for ${localeCode}`).toEqual(
        enRuntimeKeys
      )

      for (const key of enRuntimeKeys) {
        const enVal = getNestedValue(
          enRuntime as unknown as Record<string, unknown>,
          key
        )
        const locVal = getNestedValue(dict, key)
        expect(
          locVal.trim().length,
          `Empty runtime value in ${localeCode}.${key}`
        ).toBeGreaterThan(0)
        expect(
          locVal,
          `Raw manifest token in runtime ${localeCode}.${key}`
        ).not.toContain("__MSG_")
        expect(
          extractPlaceholders(locVal),
          `Runtime placeholder mismatch in ${localeCode}.${key}`
        ).toEqual(extractPlaceholders(enVal))
      }

      const uiDict = (await loadUiDictionary(localeCode)) as unknown as Record<
        string,
        unknown
      >
      const uiKeys = collectLeafKeys(uiDict)
      expect(uiKeys, `UI key parity mismatch for ${localeCode}`).toEqual(enUiKeys)

      for (const key of enUiKeys) {
        const enVal = getNestedValue(
          enUi as unknown as Record<string, unknown>,
          key
        )
        const locVal = getNestedValue(uiDict, key)
        expect(
          locVal.trim().length,
          `Empty UI value in ${localeCode}.${key}`
        ).toBeGreaterThan(0)
        expect(
          locVal,
          `Raw manifest token in UI ${localeCode}.${key}`
        ).not.toContain("__MSG_")
        expect(
          extractPlaceholders(locVal),
          `UI placeholder mismatch in ${localeCode}.${key}`
        ).toEqual(extractPlaceholders(enVal))
      }
    }
  })

  it("never exposes raw Chrome manifest __MSG_ tokens in APP_INFO", () => {
    expect(APP_INFO.name).not.toContain("__MSG_")
    expect(APP_INFO.description).not.toContain("__MSG_")
    expect(APP_INFO.slogan).not.toContain("__MSG_")
  })
})
