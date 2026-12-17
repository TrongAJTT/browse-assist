import rosetta from "rosetta"

import type { LanguageCode, SupportedLocale } from "~core/types"
import { en, type TranslationDict, type UiTranslationDict } from "~locales/en"
import { mergeLocaleDicts } from "~locales/mergeDicts"
import {
  type DotPaths,
  getCurrentLocale,
  resolveBrowserLocale,
  resolveLocale,
  RUNTIME_LOCALE_TABLES,
  type RuntimeTranslationKey,
  setLocale as setRuntimeLocale,
  translateFor as translateRuntimeFor
} from "./i18n"

export type UiTranslationKey = DotPaths<UiTranslationDict>
export type TranslationKey = RuntimeTranslationKey | UiTranslationKey

const UI_LOCALE_LOADERS: Record<
  Exclude<SupportedLocale, "en">,
  () => Promise<UiTranslationDict>
> = {
  vi: () => import("~locales/ui/vi").then((m) => m.viUi),
  de: () => import("~locales/ui/de").then((m) => m.deUi),
  es: () => import("~locales/ui/es").then((m) => m.esUi),
  fr: () => import("~locales/ui/fr").then((m) => m.frUi),
  ja: () => import("~locales/ui/ja").then((m) => m.jaUi),
  ko: () => import("~locales/ui/ko").then((m) => m.koUi),
  zh_CN: () => import("~locales/ui/zh_CN").then((m) => m.zh_CNUi),
  zh_TW: () => import("~locales/ui/zh_TW").then((m) => m.zh_TWUi)
}

const uiI18n = rosetta<Record<string, unknown>>({ en })
uiI18n.locale("en")

const loadedUiLocales = new Set<SupportedLocale>(["en"])
const pendingUiLoads = new Map<SupportedLocale, Promise<UiTranslationDict>>()
const loadListeners = new Set<(locale: SupportedLocale) => void>()

export function isUiLocaleLoaded(locale: SupportedLocale): boolean {
  return loadedUiLocales.has(locale)
}

export function subscribeUiLocaleLoaded(
  listener: (locale: SupportedLocale) => void
): () => void {
  loadListeners.add(listener)
  return () => {
    loadListeners.delete(listener)
  }
}

/**
 * Lazily loads the UI dictionary chunk for non-English locales and merges it
 * with the already-loaded runtime dictionary. English is preloaded synchronously.
 */
export async function ensureUiLocaleLoaded(
  locale: SupportedLocale
): Promise<void> {
  if (loadedUiLocales.has(locale) || locale === "en") return

  let pending = pendingUiLoads.get(locale)
  if (!pending) {
    const loader = UI_LOCALE_LOADERS[locale]
    pending = loader()
    pendingUiLoads.set(locale, pending)
  }

  try {
    const uiDict = await pending
    const merged = mergeLocaleDicts(RUNTIME_LOCALE_TABLES[locale], uiDict)
    uiI18n.set(locale, merged as unknown as Record<string, unknown>)
    loadedUiLocales.add(locale)
    for (const listener of loadListeners) {
      listener(locale)
    }
  } finally {
    pendingUiLoads.delete(locale)
  }
}

/**
 * Loads and returns the raw UI dictionary table for a locale (useful in tests and diagnostics).
 */
export async function loadUiDictionary(
  locale: SupportedLocale
): Promise<UiTranslationDict> {
  if (locale === "en") {
    const { enUi } = await import("~locales/ui/en")
    return enUi
  }
  return UI_LOCALE_LOADERS[locale]()
}

/**
 * Updates active locale across runtime and UI i18n instances.
 */
export function setLocale(lang: LanguageCode = "auto"): SupportedLocale {
  const resolved = setRuntimeLocale(lang)
  uiI18n.locale(resolved)
  return resolved
}

/**
 * Translates any runtime or UI key for a specific locale, falling back to runtime locale
 * and then English if the non-English UI chunk has not finished loading.
 */
export function translateFor(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  if (loadedUiLocales.has(locale)) {
    const translated = uiI18n.t(key, params, locale)
    if (translated) return translated
  } else if (locale !== "en") {
    const runtimeTranslated = translateRuntimeFor(
      locale,
      key as RuntimeTranslationKey,
      params
    )
    if (runtimeTranslated && runtimeTranslated !== key) {
      return runtimeTranslated
    }
  }

  if (locale !== "en") {
    const fallback = uiI18n.t(key, params, "en")
    if (fallback) return fallback
  }
  return key
}

/**
 * Translates any runtime or UI key for the currently active locale.
 */
export function t(
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  return translateFor(getCurrentLocale(), key, params)
}

export { getCurrentLocale, resolveBrowserLocale, resolveLocale }
export type { TranslationDict }
