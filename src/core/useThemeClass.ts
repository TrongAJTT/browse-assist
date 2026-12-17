import { useEffect, useState } from "react"

import { DEFAULT_SETTINGS, type ThemeMode } from "~core/types"

/**
 * Resolves the effective dark/light theme class for Popup and Options pages
 * while tracking system `prefers-color-scheme` changes reactively.
 */
export function useThemeClass(themeMode?: ThemeMode): {
  isDark: boolean
  themeClass: "theme-dark" | "theme-light"
} {
  const activeThemeMode = themeMode ?? DEFAULT_SETTINGS.theme
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    return typeof window !== "undefined"
      ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true)
      : true
  })

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches)
    mediaQuery.addEventListener("change", handler)
    return () => mediaQuery.removeEventListener("change", handler)
  }, [])

  const isDark =
    activeThemeMode === "dark" ||
    (activeThemeMode === "system" && systemPrefersDark)

  return {
    isDark,
    themeClass: isDark ? "theme-dark" : "theme-light"
  }
}
