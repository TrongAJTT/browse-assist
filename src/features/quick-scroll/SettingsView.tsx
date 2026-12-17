import type React from "react"

import { useStorage } from "@plasmohq/storage/hook"

import { EdgePositionPicker } from "~components/EdgePositionPicker"
import { SubSettingsLayout } from "~components/SubSettingsLayout"
import {
  DEFAULT_QUICK_SCROLL_CONFIG,
  DEFAULT_SETTINGS,
  normalizeEdgePlacement,
  STORAGE_KEYS,
  type EdgePlacement,
  type FeatureSettings,
  type QuickScrollButtonShape,
  type QuickScrollButtonsMode,
  type QuickScrollConfig
} from "~core/types"
import { useI18n } from "~core/useI18n"

import { BehaviorSection } from "./settings/BehaviorSection"
import { ControlsStyleSection } from "./settings/ControlsStyleSection"

interface QuickScrollSettingsViewProps {
  onBack: () => void
}

/**
 * Sub-settings view for Quick Scroll Buttons.
 * Composes placement, controls/style, and behavior sections.
 */
export const QuickScrollSettingsView: React.FC<
  QuickScrollSettingsViewProps
> = ({ onBack }) => {
  const { t } = useI18n()
  const [settings, setSettings] = useStorage<FeatureSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  )

  const isMasterEnabled = settings?.quickScroll ?? DEFAULT_SETTINGS.quickScroll
  const currentConfig: QuickScrollConfig =
    settings?.quickScrollConfig ?? DEFAULT_SETTINGS.quickScrollConfig

  const updateQuickScrollConfig = (
    updater: (prevConfig: QuickScrollConfig) => QuickScrollConfig
  ) => {
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      quickScrollConfig: updater(
        prev?.quickScrollConfig ?? DEFAULT_SETTINGS.quickScrollConfig
      )
    }))
  }

  const handleToggleMaster = (enabled: boolean) => {
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      quickScroll: enabled
    }))
  }

  const currentPlacement = normalizeEdgePlacement(
    currentConfig.placement ?? currentConfig.position,
    DEFAULT_QUICK_SCROLL_CONFIG.placement
  )

  const handleSelectPlacement = (placement: EdgePlacement) => {
    updateQuickScrollConfig((cfg) => ({ ...cfg, placement }))
  }

  const handleSelectButtonsMode = (buttonsMode: QuickScrollButtonsMode) => {
    updateQuickScrollConfig((cfg) => ({ ...cfg, buttonsMode }))
  }

  const handleSelectButtonShape = (buttonShape: QuickScrollButtonShape) => {
    updateQuickScrollConfig((cfg) => ({ ...cfg, buttonShape }))
  }

  const handleSelectOpacity = (opacityStr: string) => {
    const opacity = parseFloat(opacityStr)
    if (Number.isNaN(opacity)) return
    updateQuickScrollConfig((cfg) => ({ ...cfg, opacity }))
  }

  const handleToggleOption = (
    key: keyof Pick<
      QuickScrollConfig,
      | "autoHide"
      | "enableReturnMemory"
      | "hideOnNativeButton"
      | "enableAutoScrollPan"
    >
  ) => {
    const currentValue =
      key === "enableAutoScrollPan"
        ? (currentConfig.enableAutoScrollPan ??
          DEFAULT_QUICK_SCROLL_CONFIG.enableAutoScrollPan ??
          true)
        : Boolean(currentConfig[key])

    updateQuickScrollConfig((cfg) => ({
      ...cfg,
      [key]: !currentValue
    }))
  }

  return (
    <SubSettingsLayout
      title={t("features.quickScroll.title")}
      enabled={isMasterEnabled}
      onToggle={handleToggleMaster}
      onBack={onBack}>
      <div className="space-y-4">
        <div className="space-y-2">
          <span className="section-header">{t("common.screenPosition")}</span>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-content-primary">
              {t("features.quickScroll.settings.buttonPlacement")}
            </span>
            <p className="text-[11px] text-content-muted leading-snug">
              {t("features.quickScroll.settings.buttonPlacementDesc")}
            </p>
            <EdgePositionPicker
              allowedEdges={["left", "right"]}
              value={currentPlacement}
              onChange={handleSelectPlacement}
            />
          </div>
        </div>

        <ControlsStyleSection
          buttonsMode={currentConfig.buttonsMode}
          buttonShape={currentConfig.buttonShape ?? "circle"}
          opacity={currentConfig.opacity ?? 1}
          onSelectButtonsMode={handleSelectButtonsMode}
          onSelectButtonShape={handleSelectButtonShape}
          onSelectOpacity={handleSelectOpacity}
        />

        <BehaviorSection
          autoHide={currentConfig.autoHide}
          enableReturnMemory={currentConfig.enableReturnMemory}
          hideOnNativeButton={Boolean(currentConfig.hideOnNativeButton)}
          enableAutoScrollPan={
            currentConfig.enableAutoScrollPan ??
            DEFAULT_QUICK_SCROLL_CONFIG.enableAutoScrollPan ??
            true
          }
          onToggleOption={handleToggleOption}
        />
      </div>
    </SubSettingsLayout>
  )
}
