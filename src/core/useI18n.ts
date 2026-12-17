import { useContext, useMemo } from "react"

import { I18nContext, type I18nContextValue } from "~core/i18nContext"
import {
  getCurrentLocale,
  translateFor,
  type TranslationKey
} from "~core/i18nUi"

function standaloneTranslate(
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  return translateFor(getCurrentLocale(), key, params)
}

/**
 * React hook for localized UI components.
 * Reads from the centralized I18nProvider context when mounted inside Popup or Options,
 * with a lightweight zero-watcher fallback for isolated component renders/tests.
 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  return useMemo<I18nContextValue>(
    () =>
      ctx ?? {
        t: standaloneTranslate,
        locale: getCurrentLocale()
      },
    [ctx]
  )
}
