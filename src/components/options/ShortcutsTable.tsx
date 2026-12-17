import { ExternalLink } from "~components/icons"

import { ShortcutBadge } from "~components/ShortcutBadge"
import { isColorPickerSupported } from "~core/browserDetect"
import { openBrowserShortcutsPage } from "~core/shortcutsHelper"
import type { FeatureSettings } from "~core/types"
import { useI18n } from "~core/useI18n"

interface ShortcutsTableProps {
  settings: FeatureSettings
  commands: Record<string, string>
}

function formatModifier(mod?: string): string {
  if (!mod) return ""
  switch (mod.toLowerCase()) {
    case "shift":
      return "Shift"
    case "alt":
      return "Alt"
    case "ctrl":
      return "Ctrl"
    case "ctrl+shift":
      return "Ctrl + Shift"
    case "ctrl+alt":
      return "Ctrl + Alt"
    case "alt+shift":
      return "Alt + Shift"
    case "left-click":
      return "Left Click"
    case "right-click":
      return "Right Click"
    default:
      return mod
  }
}

export function ShortcutsTable({ settings, commands }: ShortcutsTableProps) {
  const { t } = useI18n()

  return (
    <section className="mt-10 p-6 rounded-2xl bg-app-surface border border-border-subtle">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-content-primary">
            {t("options.shortcutsTitle")}
          </h2>
          <p className="text-xs text-content-muted mt-0.5">
            {t("options.shortcutsSubtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openBrowserShortcutsPage().catch(() => {})}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-accent bg-accent-subtle hover:bg-accent-glow active:scale-[0.98] border border-accent/30 rounded-xl transition-all shadow-sm">
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{t("options.customizeShortcuts")}</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-divider text-xs font-semibold text-content-muted uppercase tracking-wider">
              <th className="pb-3">{t("options.table.action")}</th>
              <th className="pb-3">{t("options.table.shortcut")}</th>
              <th className="pb-3">{t("options.table.description")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-divider text-content-secondary">
            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.pip.name")}
              </td>
              <td className="py-3">
                <ShortcutBadge shortcut={commands["toggle_picture_in_picture"]} />
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.pip.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.allowRightClick.name")}
              </td>
              <td className="py-3">
                <ShortcutBadge shortcut={commands["toggle_allow_right_click"]} />
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.allowRightClick.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.elementToys.name")}
              </td>
              <td className="py-3">
                <ShortcutBadge shortcut={commands["toggle_element_toys"]} />
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.elementToys.desc")}
              </td>
            </tr>

            {isColorPickerSupported && (
              <tr>
                <td className="py-3 font-medium text-content-primary">
                  {t("options.shortcuts.colorPicker.name")}
                </td>
                <td className="py-3">
                  <ShortcutBadge shortcut={commands["toggle_color_picker"]} />
                </td>
                <td className="py-3 text-content-muted text-xs">
                  {t("options.shortcuts.colorPicker.desc")}
                </td>
              </tr>
            )}

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.quickHub.name")}
              </td>
              <td className="py-3">
                <ShortcutBadge shortcut={commands["toggle_quick_hub"]} />
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.quickHub.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.volume.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseWheel", {
                    modifier: formatModifier(
                      settings.videoWheelControlConfig.volumeModifier
                    )
                  })}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.volume.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.speed.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseWheel", {
                    modifier: formatModifier(
                      settings.videoWheelControlConfig.speedModifier
                    )
                  })}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.speed.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.seek.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseWheel", {
                    modifier: formatModifier(
                      settings.videoWheelControlConfig.seekModifier
                    )
                  })}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.seek.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.boost.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">{"X"}</kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.boost.desc", {
                  speed: settings.videoWheelControlConfig.boostSpeed
                })}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.mouseZoom.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseWheel", {
                    modifier: formatModifier(settings.mouseZoomConfig.modifier)
                  })}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.mouseZoom.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.superDrag.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseDrag")}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.superDrag.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.quickScroll.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.doubleClickMargin")}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.quickScroll.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.smoothScroll.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.mouseWheel", { modifier: "🖱" })}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.smoothScroll.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.cleanLink.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {t("options.triggers.rightClickLink")}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.cleanLink.desc")}
              </td>
            </tr>

            <tr>
              <td className="py-3 font-medium text-content-primary">
                {t("options.shortcuts.quickHubZone.name")}
              </td>
              <td className="py-3">
                <kbd className="badge-kbd">
                  {formatModifier(settings.quickHubConfig.corner)}
                </kbd>
              </td>
              <td className="py-3 text-content-muted text-xs">
                {t("options.shortcuts.quickHubZone.desc")}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
