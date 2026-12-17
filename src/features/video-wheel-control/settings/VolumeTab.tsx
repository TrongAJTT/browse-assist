import { ArrowUpDown, MousePointerClick, Volume2 } from "~components/icons"
import React from "react"

import { SelectDropdown } from "~components/SelectDropdown"
import { SettingToggleRow } from "~components/SettingToggleRow"
import { Slider } from "~components/Slider"
import { Switch } from "~components/Switch"
import type { VideoWheelModifier } from "~core/types"
import { useI18n } from "~core/useI18n"
import { MODIFIER_OPTIONS, type VideoWheelSettingsTabProps } from "./types"

export const VolumeTab: React.FC<VideoWheelSettingsTabProps> = ({
  config,
  updateConfig
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-semibold text-content-primary">
              {t("features.videoWheelControl.settings.volumeControl")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-content-muted">
              {config.enableVolume ? t("common.enabled") : t("common.disabled")}
            </span>
            <Switch
              size="sm"
              checked={config.enableVolume}
              onChange={(checked) => updateConfig({ enableVolume: checked })}
              ariaLabel={t("features.videoWheelControl.settings.volumeControl")}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-content-primary">
              {t("features.videoWheelControl.settings.modifierKey")}
            </span>
            <span className="text-[11px] text-content-muted">
              {t("features.videoWheelControl.settings.modifierKeyDesc")}
            </span>
          </div>
          <SelectDropdown<VideoWheelModifier>
            disabled={!config.enableVolume}
            options={MODIFIER_OPTIONS}
            value={config.volumeModifier}
            onChange={(modifier) => updateConfig({ volumeModifier: modifier })}
            ariaLabel={t("features.videoWheelControl.settings.modifierKey")}
          />
        </div>
      </div>

      {config.enableVolume && (
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-xs font-semibold text-content-primary">
                {t("features.videoWheelControl.settings.volumeStep")}
              </span>
            </div>
            <span className="text-xs font-bold text-violet-400">
              {Math.round(config.volumeStep * 100)}%
            </span>
          </div>
          <Slider
            value={config.volumeStep}
            onChange={(val) => updateConfig({ volumeStep: val })}
            min={0.01}
            max={0.2}
            step={0.01}
            ariaLabel={t("features.videoWheelControl.settings.volumeStep")}
          />
        </div>
      )}

      <div className="divide-y divide-border-divider">
        <SettingToggleRow
          icon={<MousePointerClick className="w-5 h-5 text-violet-400" />}
          title={t("features.videoWheelControl.settings.clickToMute")}
          description={t("features.videoWheelControl.settings.clickToMuteDesc", {
            key: config.volumeModifier.toUpperCase()
          })}
          enabled={config.clickToMute && config.enableVolume}
          disabled={!config.enableVolume}
          onToggle={(enabled) => updateConfig({ clickToMute: enabled })}
        />

        <SettingToggleRow
          icon={<ArrowUpDown className="w-5 h-5 text-content-muted" />}
          title={t("features.videoWheelControl.settings.invertVolume")}
          description={t("features.videoWheelControl.settings.invertVolumeDesc")}
          enabled={config.invertVolumeScroll && config.enableVolume}
          disabled={!config.enableVolume}
          onToggle={(enabled) => updateConfig({ invertVolumeScroll: enabled })}
        />
      </div>
    </div>
  )
}
