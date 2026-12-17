import { useCallback, useEffect, useMemo, useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

import {
  ensureUiLocaleLoaded,
  isUiLocaleLoaded,
  resolveLocale,
  setLocale,
  subscribeUiLocaleLoaded,
  translateFor,
  type TranslationKey
} from "~core/i18nUi"
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type FeatureSettings,
  type SupportedLocale
} from "~core/types"

/**
 * React hook for localized UI components.
 * Subscribes to settings.language in @plasmohq/storage and binds t() to the resolved locale,
 * lazily hydrating non-English UI dictionaries as needed.
 */
export function useI18n(): {
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
  locale: SupportedLocale
} {
  const [settings] = useStorage<FeatureSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  )

  const language = settings?.language ?? "auto"
  const locale =
    useMemo(() => setLocale(language), [language]) ?? resolveLocale(language)

  const [, setLocaleChunkVersion] = useState(0)

  useEffect(() => {
    if (isUiLocaleLoaded(locale)) return

    let active = true
    const unsubscribe = subscribeUiLocaleLoaded((loaded) => {
      if (active && loaded === locale) {
        setLocaleChunkVersion((v) => v + 1)
      }
    })
    void ensureUiLocaleLoaded(locale).then(() => {
      if (active) {
        setLocaleChunkVersion((v) => v + 1)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [locale])

  const boundT = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translateFor(locale, key, params),
    [locale]
  )

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale.replace("_", "-")
    }
  }, [locale])

  return {
    t: boundT,
    locale
  }
}
