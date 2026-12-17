/**
 * Feature identifiers supported by Browse Assist.
 */
export type FeatureKey =
  | "allowRightClick"
  | "contextMenuActions"
  | "superDrag"
  | "smoothScroll"
  | "mouseZoom"
  | "pictureInPicture"
  | "videoWheelControl"
  | "quickScroll"
  | "colorPicker"
  | "elementToys"
  | "quickHub"
  | "imageHoverPreview"

/**
 * Views and sub-settings routes supported inside the extension popup.
 */
export type ActiveView =
  | "main"
  | "context-menu-actions-settings"
  | "super-drag-settings"
  | "quick-scroll-settings"
  | "picture-in-picture-settings"
  | "video-wheel-control-settings"
  | "smooth-scroll-settings"
  | "mouse-zoom-settings"
  | "color-picker-settings"
  | "element-toys-settings"
  | "quick-hub-settings"
  | "image-hover-preview-settings"
  | "site-rules"
  | "preferences"
  | "about"

/**
 * Maps a feature key to its corresponding sub-settings view in the popup.
 */
export function getFeatureSettingsView(key: FeatureKey): ActiveView | null {
  switch (key) {
    case "contextMenuActions":
      return "context-menu-actions-settings"
    case "superDrag":
      return "super-drag-settings"
    case "quickScroll":
      return "quick-scroll-settings"
    case "smoothScroll":
      return "smooth-scroll-settings"
    case "mouseZoom":
      return "mouse-zoom-settings"
    case "pictureInPicture":
      return "picture-in-picture-settings"
    case "videoWheelControl":
      return "video-wheel-control-settings"
    case "colorPicker":
      return "color-picker-settings"
    case "elementToys":
      return "element-toys-settings"
    case "quickHub":
      return "quick-hub-settings"
    case "imageHoverPreview":
      return "image-hover-preview-settings"
    default:
      return null
  }
}

/**
 * Screen or container boundary edge identifier.
 */
export type ScreenEdge = "left" | "right" | "top" | "bottom"

/**
 * Universal position along a container's perimeter edge.
 */
export interface EdgePlacement {
  edge: ScreenEdge
  offsetPercent: number // 0 to 100 percentage along the specified edge
}

/**
 * Safely normalizes legacy position string presets or partial EdgePlacement objects.
 */
export function normalizeEdgePlacement(
  raw: unknown,
  fallback: EdgePlacement
): EdgePlacement {
  if (!raw) return fallback

  // Already an EdgePlacement object
  if (typeof raw === "object" && raw !== null && "edge" in raw) {
    const p = raw as Partial<EdgePlacement>
    const validEdges: ScreenEdge[] = ["left", "right", "top", "bottom"]
    const edge = validEdges.includes(p.edge as ScreenEdge)
      ? (p.edge as ScreenEdge)
      : fallback.edge
    const offset =
      typeof p.offsetPercent === "number" && !isNaN(p.offsetPercent)
        ? Math.max(0, Math.min(100, Math.round(p.offsetPercent)))
        : fallback.offsetPercent
    return { edge, offsetPercent: offset }
  }

  // Legacy preset string conversions
  if (typeof raw === "string") {
    switch (raw) {
      case "top-left":
        return { edge: "left", offsetPercent: 0 }
      case "center-left":
        return { edge: "left", offsetPercent: 50 }
      case "bottom-left":
        return { edge: "left", offsetPercent: 100 }
      case "top-right":
        return { edge: "right", offsetPercent: 0 }
      case "center-right":
        return { edge: "right", offsetPercent: 50 }
      case "bottom-right":
        return { edge: "right", offsetPercent: 100 }
      default:
        return fallback
    }
  }

  return fallback
}

export type SupportedLocale =
  | "en"
  | "vi"
  | "de"
  | "es"
  | "fr"
  | "ja"
  | "ko"
  | "zh_CN"
  | "zh_TW"

export type LanguageCode = "auto" | SupportedLocale

/**
 * Appearance theme options: "dark" | "light" | "system".
 */
export type ThemeMode = "dark" | "light" | "system"

/**
 * Popup display layout mode: "list" (detailed) or "grid" (compact).
 */
export type ViewMode = "list" | "grid"

/**
 * Storage keys used across extension contexts.
 */
export const STORAGE_KEYS = {
  SETTINGS: "browse_assist_settings",
  SITE_RULES: "browse_assist_site_rules",
  COLOR_HISTORY: "browse_assist_color_history",
  LAST_VIEW: "browse_assist_last_view"
} as const

/**
 * UI display metadata for each feature.
 */
export interface FeatureMeta {
  key: FeatureKey
  title: string
  description: string
  icon: string
  hasSettings?: boolean
}

/**
 * Registered list of all features with their presentation metadata.
 */
export const FEATURES_LIST: FeatureMeta[] = [
  {
    key: "allowRightClick",
    title: "Allow Right Click",
    description:
      "Re-enable context menu, selection, and copy on restricted websites.",
    icon: "🖱️"
  },
  {
    key: "contextMenuActions",
    title: "Context Menu Actions",
    description:
      "Custom right-click menu actions for copying clean, formatted links.",
    icon: "📋",
    hasSettings: true
  },
  {
    key: "superDrag",
    title: "Super Drag",
    description:
      "Drag selected text to search or drag hyperlinks to open in new tabs.",
    icon: "👆",
    hasSettings: true
  },
  {
    key: "quickScroll",
    title: "Quick Scroll Buttons",
    description:
      "Floating smart buttons to smoothly jump to page top or bottom.",
    icon: "🧭",
    hasSettings: true
  },
  {
    key: "pictureInPicture",
    title: "Universal Picture-in-Picture",
    description: "Toggle floating video window using customizable shortcut.",
    icon: "📺",
    hasSettings: true
  },
  {
    key: "videoWheelControl",
    title: "Video Wheel Control",
    description:
      "Adjust video volume and playback speed smoothly using the mouse wheel.",
    icon: "🔊",
    hasSettings: true
  },
  {
    key: "smoothScroll",
    title: "Smooth Scrolling",
    description: "Enhanced, fluid page scrolling with interpolated physics.",
    icon: "📜",
    hasSettings: true
  },
  {
    key: "mouseZoom",
    title: "Mouse Pin-to-Zoom",
    description:
      "Hold modifier key and scroll mouse wheel to zoom into cursor position.",
    icon: "🔍",
    hasSettings: true
  },
  {
    key: "colorPicker",
    title: "Color Picker",
    description:
      "Pick any pixel color from the screen with instant multi-format copy.",
    icon: "🎨",
    hasSettings: true
  },
  {
    key: "elementToys",
    title: "Element Toys",
    description:
      "Inspect, zap, edit text, or reposition elements on any web page.",
    icon: "⚡",
    hasSettings: true
  },
  {
    key: "quickHub",
    title: "Quick Hub",
    description:
      "On-screen quick utility hub with smart corner hover activation.",
    icon: "✨",
    hasSettings: true
  },
  {
    key: "imageHoverPreview",
    title: "Image Hover Preview",
    description:
      "Hover over images or image links to preview them in full size.",
    icon: "🖼️",
    hasSettings: true
  }
]
