import type {
  FeatureKey,
  LanguageCode,
  ThemeMode,
  ViewMode
} from "./common"
import {
  DEFAULT_COLOR_PICKER_CONFIG,
  DEFAULT_CONTEXT_MENU_ACTIONS_CONFIG,
  DEFAULT_ELEMENT_TOYS_CONFIG,
  DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG,
  DEFAULT_MOUSE_ZOOM_CONFIG,
  DEFAULT_PICTURE_IN_PICTURE_CONFIG,
  DEFAULT_QUICK_HUB_CONFIG,
  DEFAULT_QUICK_SCROLL_CONFIG,
  DEFAULT_SUPER_DRAG_CONFIG,
  DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
  SMOOTH_SCROLL_PRESETS,
  type ColorPickerConfig,
  type ContextMenuActionsConfig,
  type ElementToysConfig,
  type ImageHoverPreviewConfig,
  type MouseZoomConfig,
  type PictureInPictureConfig,
  type QuickHubConfig,
  type QuickScrollConfig,
  type SmoothScrollConfig,
  type SuperDragConfig,
  type VideoWheelControlConfig
} from "./features"

/**
 * Feature layout configuration for popup menu customization.
 */
export interface FeatureLayoutConfig {
  order: FeatureKey[]
  hidden: FeatureKey[]
}

export const DEFAULT_FEATURE_LAYOUT_CONFIG: FeatureLayoutConfig = {
  order: [
    "allowRightClick",
    "superDrag",
    "contextMenuActions",
    "quickScroll",
    "smoothScroll",
    "pictureInPicture",
    "videoWheelControl",
    "mouseZoom",
    "colorPicker",
    "elementToys",
    "quickHub",
    "imageHoverPreview"
  ],
  hidden: []
}

/**
 * Deduplicates and fills in missing features for consistent menu ordering.
 */
export function normalizeFeatureOrder(order?: FeatureKey[]): FeatureKey[] {
  const source = order ?? DEFAULT_FEATURE_LAYOUT_CONFIG.order
  const deduplicated: FeatureKey[] = []
  const seen = new Set<FeatureKey>()
  for (const k of source) {
    if (!seen.has(k)) {
      seen.add(k)
      deduplicated.push(k)
    }
  }
  const missing = DEFAULT_FEATURE_LAYOUT_CONFIG.order.filter(
    (k) => !seen.has(k)
  )
  return [...deduplicated, ...missing]
}

export function normalizeFeatureHidden(hidden?: FeatureKey[]): FeatureKey[] {
  if (!hidden) return []
  return Array.from(new Set(hidden))
}

/**
 * Navigation preferences for popup memory.
 */
export interface PopupNavigationConfig {
  rememberLastView: boolean
  sessionTimeoutMinutes: number
  showSearchAndFilter?: boolean
}

export const DEFAULT_POPUP_NAVIGATION_CONFIG: PopupNavigationConfig = {
  rememberLastView: true,
  sessionTimeoutMinutes: 10,
  showSearchAndFilter: false
}

/**
 * Settings map tracking the enabled state of each feature and sub-configurations.
 */
export interface FeatureSettings {
  theme: ThemeMode
  language?: LanguageCode
  viewMode?: ViewMode
  allowRightClick: boolean
  contextMenuActions: boolean
  superDrag: boolean
  smoothScroll: boolean
  mouseZoom: boolean
  pictureInPicture: boolean
  videoWheelControl: boolean
  quickScroll: boolean
  colorPicker: boolean
  elementToys: boolean
  quickHub: boolean
  imageHoverPreview: boolean
  featureLayout: FeatureLayoutConfig
  popupNavigation: PopupNavigationConfig
  contextMenuActionsConfig: ContextMenuActionsConfig
  superDragConfig: SuperDragConfig
  smoothScrollConfig: SmoothScrollConfig
  mouseZoomConfig: MouseZoomConfig
  pictureInPictureConfig: PictureInPictureConfig
  videoWheelControlConfig: VideoWheelControlConfig
  quickScrollConfig: QuickScrollConfig
  colorPickerConfig: ColorPickerConfig
  elementToysConfig: ElementToysConfig
  quickHubConfig: QuickHubConfig
  imageHoverPreviewConfig: ImageHoverPreviewConfig
}

/**
 * Default feature configuration.
 * All features are enabled by default upon installation.
 */
export const DEFAULT_SETTINGS: FeatureSettings = {
  theme: "system",
  language: "auto",
  viewMode: "list",
  allowRightClick: true,
  contextMenuActions: true,
  superDrag: true,
  smoothScroll: true,
  mouseZoom: true,
  pictureInPicture: true,
  videoWheelControl: true,
  quickScroll: true,
  colorPicker: true,
  elementToys: true,
  quickHub: true,
  imageHoverPreview: true,
  featureLayout: DEFAULT_FEATURE_LAYOUT_CONFIG,
  popupNavigation: DEFAULT_POPUP_NAVIGATION_CONFIG,
  contextMenuActionsConfig: DEFAULT_CONTEXT_MENU_ACTIONS_CONFIG,
  superDragConfig: DEFAULT_SUPER_DRAG_CONFIG,
  smoothScrollConfig: {
    ...SMOOTH_SCROLL_PRESETS.balanced,
    interceptionMode: "smart"
  },
  mouseZoomConfig: DEFAULT_MOUSE_ZOOM_CONFIG,
  pictureInPictureConfig: DEFAULT_PICTURE_IN_PICTURE_CONFIG,
  videoWheelControlConfig: DEFAULT_VIDEO_WHEEL_CONTROL_CONFIG,
  quickScrollConfig: DEFAULT_QUICK_SCROLL_CONFIG,
  colorPickerConfig: DEFAULT_COLOR_PICKER_CONFIG,
  elementToysConfig: DEFAULT_ELEMENT_TOYS_CONFIG,
  quickHubConfig: DEFAULT_QUICK_HUB_CONFIG,
  imageHoverPreviewConfig: DEFAULT_IMAGE_HOVER_PREVIEW_CONFIG
}
