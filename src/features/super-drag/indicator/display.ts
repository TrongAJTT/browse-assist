/**
 * Super Drag - Indicator Icons, Action Glyphs & Localized Display Metadata
 */

import { t } from "~core/i18n"
import type { SuperDragAction } from "~core/types"
import type { BadgeTheme, DragTargetType } from "../types"

export const ICONS = {
  tabBackground: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  tabForeground: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  windowActive: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/></svg>`,
  windowBg: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M2 8h20"/></svg>`,
  incognito: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5"/><path d="M3 7h18"/><circle cx="7" cy="14" r="2"/><circle cx="17" cy="14" r="2"/></svg>`,
  copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  copyText: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>`,
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  none: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>`
}

/**
 * Returns crisp 24x24 Lucide-style SVG path markup for a Super Drag action
 * rendered inside a radial sector.
 */
export function getRadialActionGlyph(
  action: SuperDragAction,
  targetType: DragTargetType
): string {
  switch (action) {
    case "open_bg_tab":
      return `<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`
    case "open_active_tab":
      return targetType === "text"
        ? `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`
        : `<rect width="18" height="14" x="3" y="5" rx="2"/><path d="M3 10h18"/><path d="M10 5v5"/>`
    case "open_window_active":
      return `<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/>`
    case "open_incognito_active":
      return `<path d="M2 12a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5"/><path d="M3 7h18"/><circle cx="7" cy="14" r="2"/><circle cx="17" cy="14" r="2"/>`
    case "copy_to_clipboard":
      return `<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`
    case "copy_link_text":
      return `<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>`
    case "copy_markdown":
      return `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`
    case "search_image":
      return `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`
    case "none":
    default:
      return `<line x1="6" y1="12" x2="18" y2="12"/>`
  }
}

/**
 * Resolves action display config: text label, short label, icon, and border color theme.
 */
export function getActionDisplay(
  action: SuperDragAction,
  targetType: DragTargetType
): {
  label: string
  shortLabel: string
  icon: string
  theme: BadgeTheme
} {
  const typeLabel =
    targetType === "text"
      ? t("features.superDrag.logic.types.search")
      : targetType === "image"
        ? t("features.superDrag.logic.types.image")
        : t("features.superDrag.logic.types.link")

  switch (action) {
    case "open_bg_tab":
      return {
        label: t("features.superDrag.logic.dropOpenBackground", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenBackground", {
          type: typeLabel
        }),
        icon: ICONS.tabBackground,
        theme: "indigo"
      }
    case "open_active_tab":
      return {
        label: t("features.superDrag.logic.dropOpenActive", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenActive", {
          type: typeLabel
        }),
        icon: ICONS.tabForeground,
        theme: "sky"
      }
    case "open_window_active":
      return {
        label: t("features.superDrag.logic.dropOpenWindow", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenWindow", {
          type: typeLabel
        }),
        icon: ICONS.windowActive,
        theme: "sky"
      }
    case "open_incognito_active":
      return {
        label: t("features.superDrag.logic.dropOpenIncognito", {
          type: typeLabel
        }),
        shortLabel: t("features.superDrag.logic.shortOpenIncognito", {
          type: typeLabel
        }),
        icon: ICONS.incognito,
        theme: "amber"
      }
    case "copy_link_text":
      return {
        label: t("features.superDrag.logic.dropCopyLinkText"),
        shortLabel: t("features.superDrag.logic.shortCopyLinkText"),
        icon: ICONS.copyText,
        theme: "sky"
      }
    case "copy_markdown":
      return {
        label: t("features.superDrag.logic.dropCopyMarkdown"),
        shortLabel: t("features.superDrag.logic.shortCopyMarkdown"),
        icon: ICONS.copyText,
        theme: "sky"
      }
    case "search_image":
      return {
        label: t("features.superDrag.logic.dropSearchImage"),
        shortLabel: t("features.superDrag.logic.shortSearchImage"),
        icon: ICONS.search,
        theme: "indigo"
      }
    case "copy_to_clipboard":
      return {
        label:
          targetType === "text"
            ? t("features.superDrag.logic.dropCopyText")
            : targetType === "image"
              ? t("features.superDrag.logic.dropCopyImageLink")
              : t("features.superDrag.logic.dropCopyLinkUrl"),
        shortLabel:
          targetType === "text"
            ? t("features.superDrag.logic.shortCopyText")
            : targetType === "image"
              ? t("features.superDrag.logic.shortCopyImageLink")
              : t("features.superDrag.logic.shortCopyLinkUrl"),
        icon: ICONS.copy,
        theme: "emerald"
      }
    case "none":
    default:
      return {
        label: t("features.superDrag.logic.noAction"),
        shortLabel: t("features.superDrag.logic.noAction"),
        icon: ICONS.none,
        theme: "indigo"
      }
  }
}
