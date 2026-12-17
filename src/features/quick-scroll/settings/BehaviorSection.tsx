import { Ban, Eye, History, MoveVertical } from "~components/icons"
import type React from "react"

import { SettingToggleRow } from "~components/SettingToggleRow"
import type { QuickScrollConfig } from "~core/types"
import { useI18n } from "~core/useI18n"

type QuickScrollBooleanOption = keyof Pick<
  QuickScrollConfig,
  | "autoHide"
  | "enableReturnMemory"
  | "hideOnNativeButton"
  | "enableAutoScrollPan"
>

interface BehaviorSectionProps {
  autoHide: boolean
  enableReturnMemory: boolean
  hideOnNativeButton: boolean
  enableAutoScrollPan: boolean
  onToggleOption: (key: QuickScrollBooleanOption) => void
}

/**
 * Behavior & Intelligence section for Quick Scroll settings,
 * including Hold-to-Pan Autoscroll toggle.
 */
export const BehaviorSection: React.FC<BehaviorSectionProps> = ({
  autoHide,
  enableReturnMemory,
  hideOnNativeButton,
  enableAutoScrollPan,
  onToggleOption
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-1 pt-3 border-t border-border-divider">
      <span className="section-header">
        {t("features.quickScroll.settings.behaviorIntel")}
      </span>

      <div className="divide-y divide-border-divider">
        <SettingToggleRow
          icon={<Eye className="w-5 h-5 text-cyan-400" />}
          title={t("features.quickScroll.settings.autoDim")}
          description={t("features.quickScroll.settings.autoDimDesc")}
          enabled={autoHide}
          onToggle={() => onToggleOption("autoHide")}
        />

        <SettingToggleRow
          icon={<History className="w-5 h-5 text-amber-400" />}
          title={t("features.quickScroll.settings.scrollMemory")}
          description={t("features.quickScroll.settings.scrollMemoryDesc")}
          enabled={enableReturnMemory}
          onToggle={() => onToggleOption("enableReturnMemory")}
        />

        <SettingToggleRow
          icon={<Ban className="w-5 h-5 text-rose-400" />}
          title={t("features.quickScroll.settings.hideOnNative")}
          description={t("features.quickScroll.settings.hideOnNativeDesc")}
          enabled={hideOnNativeButton}
          onToggle={() => onToggleOption("hideOnNativeButton")}
        />

        <SettingToggleRow
          icon={<MoveVertical className="w-5 h-5 text-indigo-400" />}
          title={t("features.quickScroll.settings.holdAutoScroll")}
          description={t("features.quickScroll.settings.holdAutoScrollDesc")}
          enabled={enableAutoScrollPan}
          onToggle={() => onToggleOption("enableAutoScrollPan")}
        />
      </div>
    </div>
  )
}
