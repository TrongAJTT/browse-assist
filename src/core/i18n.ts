import rosetta from "rosetta"

import type { LanguageCode, SupportedLocale } from "~core/types"
import { deRuntime } from "~locales/runtime/de"
import {
  enRuntime,
  type RuntimeTranslationDict
} from "~locales/runtime/en"
import { esRuntime } from "~locales/runtime/es"
import { frRuntime } from "~locales/runtime/fr"
import { jaRuntime } from "~locales/runtime/ja"
import { koRuntime } from "~locales/runtime/ko"
import { viRuntime } from "~locales/runtime/vi"
import { zh_CNRuntime } from "~locales/runtime/zh_CN"
import { zh_TWRuntime } from "~locales/runtime/zh_TW"

const RUNTIME_LOCALE_TABLES: Record<SupportedLocale, RuntimeTranslationDict> = {
  en: enRuntime,
  vi: viRuntime,
  de: deRuntime,
  es: esRuntime,
  fr: frRuntime,
  ja: jaRuntime,
  ko: koRuntime,
  zh_CN: zh_CNRuntime,
  zh_TW: zh_TWRuntime
}

export type DotPaths<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string
        ? K
        : `${K}.${DotPaths<T[K]>}`
    }[keyof T & string]

export type RuntimeTranslationKey = DotPaths<RuntimeTranslationDict>
export type TranslationKey = RuntimeTranslationKey

const i18n = rosetta<RuntimeTranslationDict>(RUNTIME_LOCALE_TABLES)
i18n.locale("en")

let activeLocale: SupportedLocale = "en"

/**
 * Maps a raw browser language tag (e.g. "vi-VN", "zh-TW", "zh-CN") to a SupportedLocale.
 */
export function resolveBrowserLocale(rawLang?: string): SupportedLocale {
  const raw = (
    rawLang ||
    (typeof chrome !== "undefined" && chrome.i18n?.getUILanguage
      ? chrome.i18n.getUILanguage()
      : undefined) ||
    (typeof navigator !== "undefined" ? navigator.language : "en")
  ).toLowerCase()

  if (raw.startsWith("vi")) return "vi"
  if (raw.startsWith("de")) return "de"
  if (raw.startsWith("es")) return "es"
  if (raw.startsWith("fr")) return "fr"
  if (raw.startsWith("ja")) return "ja"
  if (raw.startsWith("ko")) return "ko"
  if (raw.startsWith("zh")) {
    if (/(?:^|[-_])(tw|hk|mo|hant)(?:$|[-_])/.test(raw)) {
      return "zh_TW"
    }
    return "zh_CN"
  }
  return "en"
}

/**
 * Resolves a LanguageCode ("auto" or explicit locale) to a loaded SupportedLocale.
 */
export function resolveLocale(lang: LanguageCode = "auto"): SupportedLocale {
  const candidate: SupportedLocale =
    lang === "auto" ? resolveBrowserLocale() : lang
  return RUNTIME_LOCALE_TABLES[candidate] ? candidate : "en"
}

/**
 * Updates the active rosetta locale and returns the resolved SupportedLocale.
 */
export function setLocale(lang: LanguageCode = "auto"): SupportedLocale {
  const resolved = resolveLocale(lang)
  activeLocale = resolved
  i18n.locale(resolved)
  return resolved
}

/**
 * Returns the currently active locale.
 */
export function getCurrentLocale(): SupportedLocale {
  return activeLocale
}

/**
 * Translates a runtime dot-notation key for a specific locale without mutating global state,
 * falling back to English if the key is missing.
 */
export function translateFor(
  locale: SupportedLocale,
  key: RuntimeTranslationKey,
  params?: Record<string, string | number>
): string {
  const translated = i18n.t(key, params, locale)
  if (translated) return translated
  if (locale !== "en") {
    const fallback = i18n.t(key, params, "en")
    if (fallback) return fallback
  }
  return key
}

/**
 * Translates a runtime dot-notation key with optional interpolation parameters,
 * falling back to the English dictionary if a key is missing.
 */
export function t(
  key: RuntimeTranslationKey,
  params?: Record<string, string | number>
): string {
  return translateFor(activeLocale, key, params)
}

export { RUNTIME_LOCALE_TABLES, RUNTIME_LOCALE_TABLES as LOCALE_TABLES }
