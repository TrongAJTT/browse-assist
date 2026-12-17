import { ArrowUpDown, FastForward, Film, Hash } from "~components/icons"
import React from "react"

import { SelectDropdown } from "~components/SelectDropdown"
import { SettingToggleRow } from "~components/SettingToggleRow"
import { Slider } from "~components/Slider"
import { Switch } from "~components/Switch"
import type { VideoWheelModifier } from "~core/types"
import { useI18n } from "~core/useI18n"
import { MODIFIER_OPTIONS, type VideoWheelSettingsTabProps } from "./types"

export const SeekTab: React.FC<VideoWheelSettingsTabProps> = ({
  config,
  updateConfig
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FastForward className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-content-primary">
              {t("features.videoWheelControl.settings.seekControl")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-content-muted">
              {config.enableSeek ? t("common.enabled") : t("common.disabled")}
            </span>
            <Switch
              size="sm"
              checked={config.enableSeek}
              onChange={(checked) => updateConfig({ enableSeek: checked })}
              ariaLabel={t("features.videoWheelControl.settings.seekControl")}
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
            disabled={!config.enableSeek}
            options={MODIFIER_OPTIONS}
            value={config.seekModifier}
            onChange={(modifier) => updateConfig({ seekModifier: modifier })}
            ariaLabel={t("features.videoWheelControl.settings.modifierKey")}
          />
        </div>
      </div>

      {config.enableSeek && (
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FastForward className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-content-primary">
                {t("features.videoWheelControl.settings.seekStep")}
              </span>
            </div>
            <span className="text-xs font-bold text-emerald-400">
              ±{config.seekStep}s
            </span>
          </div>
          <Slider
            value={config.seekStep}
            onChange={(val) => updateConfig({ seekStep: Math.round(val) })}
            min={1}
            max={30}
            step={1}
            ariaLabel={t("features.videoWheelControl.settings.seekStep")}
          />
        </div>
      )}

      <div className="divide-y divide-border-divider pt-1">
        <SettingToggleRow
          icon={<Hash className="w-5 h-5 text-emerald-400" />}
          title={t("features.videoWheelControl.settings.numberKeySeek")}
          description={t("features.videoWheelControl.settings.numberKeySeekDesc")}
          enabled={config.enableNumberSeek ?? true}
          onToggle={(enabled) => updateConfig({ enableNumberSeek: enabled })}
        />

        <SettingToggleRow
          icon={<Film className="w-5 h-5 text-amber-400" />}
          title={t("features.videoWheelControl.settings.frameStepper")}
          description={t("features.videoWheelControl.settings.frameStepperDesc")}
          enabled={config.enableFrameStep && config.enableSeek}
          disabled={!config.enableSeek}
          onToggle={(enabled) => updateConfig({ enableFrameStep: enabled })}
        />

        <SettingToggleRow
          icon={<ArrowUpDown className="w-5 h-5 text-content-muted" />}
          title={t("features.videoWheelControl.settings.invertSeek")}
          description={t("features.videoWheelControl.settings.invertSeekDesc")}
          enabled={config.invertSeekScroll && config.enableSeek}
          disabled={!config.enableSeek}
          onToggle={(enabled) => updateConfig({ invertSeekScroll: enabled })}
        />
      </div>
    </div>
  )
}
