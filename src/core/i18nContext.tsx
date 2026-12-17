import type React from "react"
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react"

import {
  ensureUiLocaleLoaded,
  isUiLocaleLoaded,
  resolveLocale,
  setLocale,
  subscribeUiLocaleLoaded,
  translateFor,
  type TranslationKey
} from "~core/i18nUi"
import type { LanguageCode, SupportedLocale } from "~core/types"

export interface I18nContextValue {
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
  locale: SupportedLocale
}

export const I18nContext = createContext<I18nContextValue | null>(null)

interface I18nProviderProps {
  language?: LanguageCode
  children: React.ReactNode
}

/**
 * Provides a centralized, memoized i18n translator across Popup / Options UI trees.
 * Avoids attaching dozens of redundant @plasmohq/storage watchers inside child components.
 */
export function I18nProvider({
  language = "auto",
  children
}: I18nProviderProps) {
  const locale =
    useMemo(() => setLocale(language), [language]) ?? resolveLocale(language)

  const [chunkVersion, setChunkVersion] = useState(0)

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale.replace("_", "-")
    }
  }, [locale])

  useEffect(() => {
    if (isUiLocaleLoaded(locale)) return

    let active = true
    const unsubscribe = subscribeUiLocaleLoaded((loaded) => {
      if (active && loaded === locale) {
        setChunkVersion((v) => v + 1)
      }
    })
    void ensureUiLocaleLoaded(locale).then(() => {
      if (active) {
        setChunkVersion((v) => v + 1)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [locale])

  const boundT = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      void chunkVersion
      return translateFor(locale, key, params)
    },
    [locale, chunkVersion]
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      t: boundT,
      locale
    }),
    [boundT, locale]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
