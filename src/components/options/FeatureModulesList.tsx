import { ChevronRight } from "~components/icons"

import { ShortcutBadge } from "~components/ShortcutBadge"
import { Switch } from "~components/Switch"
import {
  FEATURE_CATALOG_LIST,
  getLocalizedFeatureMeta
} from "~core/featureCatalog"
import { openExtensionPopup } from "~core/popupHelper"
import {
  getFeatureSettingsView,
  type FeatureKey,
  type FeatureSettings
} from "~core/types"
import { useI18n } from "~core/useI18n"

interface FeatureModulesListProps {
  settings: FeatureSettings
  commands: Record<string, string>
  onToggleFeature: (key: FeatureKey) => void
}

function getFeatureShortcut(
  key: FeatureKey,
  commands: Record<string, string>
): string | undefined {
  switch (key) {
    case "pictureInPicture":
      return commands["toggle_picture_in_picture"]
    case "allowRightClick":
      return commands["toggle_allow_right_click"]
    case "elementToys":
      return commands["toggle_element_toys"]
    case "colorPicker":
      return commands["toggle_color_picker"]
    case "quickHub":
      return commands["toggle_quick_hub"]
    default:
      return undefined
  }
}

export function FeatureModulesList({
  settings,
  commands,
  onToggleFeature
}: FeatureModulesListProps) {
  const { t } = useI18n()

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-base font-semibold text-content-primary">
        {t("options.activeModules")}
      </h2>

      <div className="grid gap-3.5">
        {FEATURE_CATALOG_LIST.map((rawFeature) => {
          const feature = getLocalizedFeatureMeta(rawFeature.key, t)
          const isEnabled = settings[feature.key]
          const IconComp = feature.icon
          const iconColor = feature.colorClass
          const shortcut = getFeatureShortcut(feature.key, commands)
          const settingsView = getFeatureSettingsView(feature.key)
          const hasSettings = Boolean(feature.hasSettings && settingsView)

          const handleCardClick = () => {
            if (hasSettings && settingsView) {
              openExtensionPopup(settingsView)
            } else {
              onToggleFeature(feature.key)
            }
          }

          return (
            <div
              key={feature.key}
              className={`p-5 rounded-2xl border transition-all select-none group ${
                isEnabled
                  ? "bg-app-surface border-border-subtle shadow-md"
                  : "bg-app-surface/40 border-border-divider/60 opacity-60"
              }`}>
              <div className="flex items-start justify-between gap-4">
                <div
                  onClick={handleCardClick}
                  className="flex items-start gap-4 flex-1 min-w-0 cursor-pointer">
                  <div className="shrink-0 mt-2 group-hover:scale-105 transition-transform">
                    <IconComp className={`w-7 h-7 ${iconColor}`} />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-content-primary group-hover:text-accent transition-colors">
                        {feature.title}
                      </h3>
                      {shortcut !== undefined && (
                        <div onClick={(e) => e.stopPropagation()}>
                          <ShortcutBadge shortcut={shortcut} />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-content-muted mt-1 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 mt-0.5">
                  {hasSettings && (
                    <button
                      type="button"
                      title={t("options.configureInPopup", {
                        feature: feature.title
                      })}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (settingsView) openExtensionPopup(settingsView)
                      }}
                      className="p-1.5 rounded-xl text-content-muted hover:text-content-primary hover:bg-app-elevated active:scale-95 transition-all focus:outline-none cursor-pointer">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}

                  <div onClick={(e) => e.stopPropagation()}>
                    <Switch
                      checked={isEnabled}
                      onChange={() => onToggleFeature(feature.key)}
                      size="md"
                      aria-label={t("common.toggleFeatureAria", {
                        feature: feature.title
                      })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
