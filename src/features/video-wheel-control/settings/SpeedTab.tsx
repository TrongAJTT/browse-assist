import { ArrowUpDown, Gauge, Maximize2, Zap } from "~components/icons"
import React from "react"

import { SelectDropdown } from "~components/SelectDropdown"
import { SettingToggleRow } from "~components/SettingToggleRow"
import { Slider } from "~components/Slider"
import { Switch } from "~components/Switch"
import type { VideoWheelModifier } from "~core/types"
import { useI18n } from "~core/useI18n"
import { MODIFIER_OPTIONS, type VideoWheelSettingsTabProps } from "./types"

export const SpeedTab: React.FC<VideoWheelSettingsTabProps> = ({
  config,
  updateConfig
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-content-primary">
              {t("features.videoWheelControl.settings.speedControl")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-content-muted">
              {config.enableSpeed ? t("common.enabled") : t("common.disabled")}
            </span>
            <Switch
              size="sm"
              checked={config.enableSpeed}
              onChange={(checked) => updateConfig({ enableSpeed: checked })}
              ariaLabel={t("features.videoWheelControl.settings.speedControl")}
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
            disabled={!config.enableSpeed}
            options={MODIFIER_OPTIONS}
            value={config.speedModifier}
            onChange={(modifier) => updateConfig({ speedModifier: modifier })}
            ariaLabel={t("features.videoWheelControl.settings.modifierKey")}
          />
        </div>
      </div>

      {config.enableSpeed && (
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-xs font-semibold text-content-primary">
                {t("features.videoWheelControl.settings.speedStep")}
              </span>
            </div>
            <span className="text-xs font-bold text-indigo-400">
              {config.speedStep.toFixed(2)}x
            </span>
          </div>
          <Slider
            value={config.speedStep}
            onChange={(val) => updateConfig({ speedStep: val })}
            min={0.05}
            max={0.5}
            step={0.05}
            ariaLabel={t("features.videoWheelControl.settings.speedStep")}
          />
        </div>
      )}

      <div className="divide-y divide-border-divider pt-1">
        <SettingToggleRow
          icon={<Zap className="w-5 h-5 text-amber-500" />}
          title={t("features.videoWheelControl.settings.holdXBoost")}
          description={t("features.videoWheelControl.settings.holdXBoostDesc")}
          enabled={config.enableHoldToBoost}
          onToggle={(enabled) => updateConfig({ enableHoldToBoost: enabled })}
        />

        <SettingToggleRow
          icon={<Maximize2 className="w-5 h-5 text-sky-400" />}
          title={t("features.videoWheelControl.settings.clickToFullscreen")}
          description={t(
            "features.videoWheelControl.settings.clickToFullscreenDesc",
            { key: config.speedModifier.toUpperCase() }
          )}
          enabled={config.clickToFullscreen && config.enableSpeed}
          disabled={!config.enableSpeed}
          onToggle={(enabled) => updateConfig({ clickToFullscreen: enabled })}
        />

        <SettingToggleRow
          icon={<ArrowUpDown className="w-5 h-5 text-content-muted" />}
          title={t("features.videoWheelControl.settings.invertSpeed")}
          description={t("features.videoWheelControl.settings.invertSpeedDesc")}
          enabled={config.invertSpeedScroll && config.enableSpeed}
          disabled={!config.enableSpeed}
          onToggle={(enabled) => updateConfig({ invertSpeedScroll: enabled })}
        />
      </div>
    </div>
  )
}
