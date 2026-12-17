import {
  AlertTriangle,
  FastForward,
  Gauge,
  Info,
  Sliders,
  Volume2
} from "~components/icons"
import React, { useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

import { SegmentedTabs, type SegmentedTabItem } from "~components/SegmentedTabs"
import { SubSettingsLayout } from "~components/SubSettingsLayout"
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type FeatureSettings,
  type VideoWheelControlConfig,
  type VideoWheelModifier
} from "~core/types"
import { useI18n } from "~core/useI18n"
import { ExtraTab } from "./settings/ExtraTab"
import { SeekTab } from "./settings/SeekTab"
import { SpeedTab } from "./settings/SpeedTab"
import { VolumeTab } from "./settings/VolumeTab"

interface VideoWheelControlSettingsViewProps {
  onBack: () => void
}

type TabType = "volume" | "speed" | "seek" | "extra"

/**
 * Domain-grouped Sub-settings view for Video Wheel Control:
 * Volume | Speed | Seek | Extra
 */
export const VideoWheelControlSettingsView: React.FC<
  VideoWheelControlSettingsViewProps
> = ({ onBack }) => {
  const { t } = useI18n()
  const [activeTab, setActiveTab] = useState<TabType>("volume")

  const tabs: SegmentedTabItem<TabType>[] = [
    {
      id: "volume",
      label: t("features.videoWheelControl.settings.tabs.volume"),
      icon: <Volume2 className="w-3.5 h-3.5" />
    },
    {
      id: "speed",
      label: t("features.videoWheelControl.settings.tabs.speed"),
      icon: <Gauge className="w-3.5 h-3.5" />
    },
    {
      id: "seek",
      label: t("features.videoWheelControl.settings.tabs.seek"),
      icon: <FastForward className="w-3.5 h-3.5" />
    },
    {
      id: "extra",
      label: t("features.videoWheelControl.settings.tabs.extra"),
      icon: <Sliders className="w-3.5 h-3.5" />
    }
  ]

  const [settings, setSettings] = useStorage<FeatureSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  )

  const isEnabled =
    settings?.videoWheelControl ?? DEFAULT_SETTINGS.videoWheelControl
  const currentConfig: VideoWheelControlConfig =
    settings?.videoWheelControlConfig ??
    DEFAULT_SETTINGS.videoWheelControlConfig

  const handleToggleFeature = (enabled: boolean) => {
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      videoWheelControl: enabled
    }))
  }

  const updateConfig = (patch: Partial<VideoWheelControlConfig>) => {
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      videoWheelControlConfig: {
        ...(prev?.videoWheelControlConfig ??
          DEFAULT_SETTINGS.videoWheelControlConfig),
        ...patch
      }
    }))
  }

  // Detect conflict between enabled modifiers
  const activeModifiers = [
    currentConfig.enableVolume
      ? { name: "Volume", key: currentConfig.volumeModifier }
      : null,
    currentConfig.enableSpeed
      ? { name: "Speed", key: currentConfig.speedModifier }
      : null,
    currentConfig.enableSeek
      ? { name: "Seek", key: currentConfig.seekModifier }
      : null
  ].filter(Boolean) as { name: string; key: VideoWheelModifier }[]

  const hasConflict =
    activeModifiers.length > 1 &&
    new Set(activeModifiers.map((m) => m.key)).size < activeModifiers.length

  return (
    <SubSettingsLayout
      title={t("features.videoWheelControl.title")}
      enabled={isEnabled}
      onToggle={handleToggleFeature}
      onBack={onBack}>
      <div className="space-y-4">
        <SegmentedTabs
          items={tabs}
          value={activeTab}
          onChange={(tab) => setActiveTab(tab)}
        />

        {hasConflict && (
          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[11px] leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <span className="font-semibold block text-amber-300">
                {t("features.videoWheelControl.settings.conflictTitle")}
              </span>
              {t("features.videoWheelControl.settings.conflictDesc")}
            </div>
          </div>
        )}

        {activeTab === "volume" && (
          <VolumeTab config={currentConfig} updateConfig={updateConfig} />
        )}
        {activeTab === "speed" && (
          <SpeedTab config={currentConfig} updateConfig={updateConfig} />
        )}
        {activeTab === "seek" && (
          <SeekTab config={currentConfig} updateConfig={updateConfig} />
        )}
        {activeTab === "extra" && (
          <ExtraTab config={currentConfig} updateConfig={updateConfig} />
        )}

        <div className="card-subtle p-3 text-[11px] text-content-muted space-y-1.5 border border-border-subtle/80 pt-2.5">
          <div className="flex items-center gap-1.5 font-semibold text-content-secondary">
            <Info className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span>{t("features.videoWheelControl.settings.noticeTitle")}</span>
          </div>
          <p className="leading-relaxed">
            {t("features.videoWheelControl.settings.noticeBody1")}
          </p>
          <p className="leading-relaxed text-content-muted">
            {t("features.videoWheelControl.settings.noticeBody2")}
          </p>
        </div>
      </div>
    </SubSettingsLayout>
  )
}
