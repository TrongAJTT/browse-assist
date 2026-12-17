import {
  ArrowUpToLine,
  Circle,
  Compass,
  Droplets,
  Pill,
  Shapes,
  Square
} from "~components/icons"
import type React from "react"

import {
  OPACITY_DROPDOWN_OPTIONS,
  SelectDropdown,
  type SelectDropdownOption
} from "~components/SelectDropdown"
import type {
  QuickScrollButtonShape,
  QuickScrollButtonsMode
} from "~core/types"
import { useI18n } from "~core/useI18n"

interface ControlsStyleSectionProps {
  buttonsMode: QuickScrollButtonsMode
  buttonShape: QuickScrollButtonShape
  opacity: number
  onSelectButtonsMode: (mode: QuickScrollButtonsMode) => void
  onSelectButtonShape: (shape: QuickScrollButtonShape) => void
  onSelectOpacity: (opacity: string) => void
}

/**
 * Controls & Style section for Quick Scroll settings.
 */
export const ControlsStyleSection: React.FC<ControlsStyleSectionProps> = ({
  buttonsMode,
  buttonShape,
  opacity,
  onSelectButtonsMode,
  onSelectButtonShape,
  onSelectOpacity
}) => {
  const { t } = useI18n()

  const buttonItems: SelectDropdownOption<QuickScrollButtonsMode>[] = [
    {
      id: "both",
      label: t("features.quickScroll.settings.modes.both"),
      icon: <Compass className="w-3.5 h-3.5" />
    },
    {
      id: "top-only",
      label: t("features.quickScroll.settings.modes.topOnly"),
      icon: <ArrowUpToLine className="w-3.5 h-3.5" />
    }
  ]

  const shapeItems: SelectDropdownOption<QuickScrollButtonShape>[] = [
    {
      id: "circle",
      label: t("common.shapes.circle"),
      icon: <Circle className="w-3.5 h-3.5" />
    },
    {
      id: "capsule",
      label: t("common.shapes.capsule"),
      icon: <Pill className="w-3.5 h-3.5" />
    },
    {
      id: "rounded",
      label: t("common.shapes.rounded"),
      icon: <Square className="w-3.5 h-3.5" />
    }
  ]

  return (
    <div className="space-y-3 pt-3 border-t border-border-divider">
      <span className="section-header">
        {t("features.quickScroll.settings.controlsStyle")}
      </span>

      <div className="flex items-center justify-between gap-3 py-0.5">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Compass className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary">
              {t("features.quickScroll.settings.buttonSelection")}
            </span>
            <p className="text-[11px] text-content-muted mt-0.5 leading-snug">
              {t("features.quickScroll.settings.buttonSelectionDesc")}
            </p>
          </div>
        </div>

        <SelectDropdown<QuickScrollButtonsMode>
          value={buttonsMode}
          options={buttonItems}
          onChange={onSelectButtonsMode}
          ariaLabel={t("features.quickScroll.settings.buttonSelection")}
        />
      </div>

      <div className="flex items-center justify-between gap-3 py-0.5">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Shapes className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary">
              {t("common.buttonShape")}
            </span>
            <p className="text-[11px] text-content-muted mt-0.5 leading-snug">
              {t("features.quickScroll.settings.buttonShapeDesc")}
            </p>
          </div>
        </div>

        <SelectDropdown<QuickScrollButtonShape>
          value={buttonShape}
          options={shapeItems}
          onChange={onSelectButtonShape}
          ariaLabel={t("common.buttonShape")}
        />
      </div>

      <div className="flex items-center justify-between gap-3 py-0.5">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Droplets className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-content-primary">
              {t("common.buttonOpacity")}
            </span>
            <p className="text-[11px] text-content-muted mt-0.5 leading-snug">
              {t("features.quickScroll.settings.buttonOpacityDesc")}
            </p>
          </div>
        </div>

        <SelectDropdown<string>
          value={String(opacity)}
          options={OPACITY_DROPDOWN_OPTIONS}
          onChange={onSelectOpacity}
          ariaLabel={t("common.buttonOpacity")}
        />
      </div>
    </div>
  )
}
