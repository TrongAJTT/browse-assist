import type { SelectDropdownOption } from "~components/SelectDropdown"
import type {
  VideoWheelControlConfig,
  VideoWheelModifier
} from "~core/types"

export interface VideoWheelSettingsTabProps {
  config: VideoWheelControlConfig
  updateConfig: (patch: Partial<VideoWheelControlConfig>) => void
}

export const MODIFIER_OPTIONS: SelectDropdownOption<VideoWheelModifier>[] = [
  { id: "shift", label: "Shift" },
  { id: "alt", label: "Alt" },
  { id: "ctrl", label: "Ctrl" },
  { id: "ctrl+shift", label: "Ctrl+Shift" },
  { id: "ctrl+alt", label: "Ctrl+Alt" },
  { id: "alt+shift", label: "Alt+Shift" }
]
