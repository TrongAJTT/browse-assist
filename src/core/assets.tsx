/**
 * Centralized Asset Management Module
 * Encapsulates static media, icons, and asset accessors for Browse Assist.
 */

import type React from "react"

const FALLBACK_ICON_DATA_URI =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><path d="m18 16 14 34 5-14 14-5z" fill="#fff"/></svg>'
  )

let cachedAppIconUri: string | null = null

/**
 * Resolves the bundled 128px extension icon via runtime manifest API,
 * avoiding embedding a duplicated ~39KB base64 PNG in every UI bundle.
 */
export function getAppIcon(): string {
  if (cachedAppIconUri) return cachedAppIconUri

  try {
    if (
      typeof chrome !== "undefined" &&
      chrome.runtime?.getManifest &&
      chrome.runtime?.getURL
    ) {
      const manifestIcons = chrome.runtime.getManifest()?.icons
      const iconPath =
        manifestIcons?.["128"] || manifestIcons?.["64"] || manifestIcons?.["48"]
      if (iconPath) {
        cachedAppIconUri = chrome.runtime.getURL(iconPath)
        return cachedAppIconUri
      }
    }
  } catch {
    // Fall back to lightweight SVG URI in non-extension environments (e.g. unit tests)
  }

  return FALLBACK_ICON_DATA_URI
}

/**
 * Centralized registry of application assets.
 */
export const ASSETS = {
  icons: {
    get app(): string {
      return getAppIcon()
    }
  }
} as const

export interface AppIconProps {
  className?: string
  alt?: string
}

/**
 * Pre-styled App Icon component for headers and identity badges.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  className = "w-8 h-8 rounded-xl object-contain shadow-md",
  alt = "Browse Assist"
}) => {
  return (
    <img
      src={getAppIcon()}
      alt={alt}
      className={className}
      draggable={false}
    />
  )
}
