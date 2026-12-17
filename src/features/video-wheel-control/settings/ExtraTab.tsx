import { Camera, Droplets, Eye } from "~components/icons"
import React from "react"

import { OPACITY_DROPDOWN_OPTIONS, SelectDropdown } from "~components/SelectDropdown"
import { SettingToggleRow } from "~components/SettingToggleRow"
import { useI18n } from "~core/useI18n"
import type { VideoWheelSettingsTabProps } from "./types"

export const ExtraTab: React.FC<VideoWheelSettingsTabProps> = ({
  config,
  updateConfig
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-3">
      <div className="divide-y divide-border-divider">
        <SettingToggleRow
          icon={<Camera className="w-5 h-5 text-pink-400" />}
          title={t("features.videoWheelControl.settings.screenshot")}
          description={t("features.videoWheelControl.settings.screenshotDesc")}
          enabled={config.enableScreenshot}
          onToggle={(enabled) => updateConfig({ enableScreenshot: enabled })}
        />

        <SettingToggleRow
          icon={<Eye className="w-5 h-5 text-indigo-400" />}
          title={t("features.videoWheelControl.settings.osd")}
          description={t("features.videoWheelControl.settings.osdDesc")}
          enabled={config.showOsd}
          onToggle={(enabled) => updateConfig({ showOsd: enabled })}
        />

        {config.showOsd && (
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <Droplets className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-content-primary">
                  {t("features.videoWheelControl.settings.osdOpacity")}
                </span>
                <span className="text-[11px] text-content-muted leading-snug mt-0.5">
                  {t("features.videoWheelControl.settings.osdOpacityDesc")}
                </span>
              </div>
            </div>

            <SelectDropdown<string>
              value={String(config.osdOpacity ?? 1)}
              options={OPACITY_DROPDOWN_OPTIONS}
              onChange={(val) => {
                const osdOpacity = parseFloat(val)
                if (!Number.isNaN(osdOpacity)) {
                  updateConfig({ osdOpacity })
                }
              }}
              ariaLabel={t("features.videoWheelControl.settings.osdOpacity")}
            />
          </div>
        )}
      </div>
    </div>
  )
}
