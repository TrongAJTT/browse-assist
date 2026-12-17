/**
 * Browse Assist - Background Service Worker Entry Point
 * Orchestrates background workers and services across extension features.
 */

import { isColorPickerSupported } from "~core/browserDetect"
import { setLocale } from "~core/i18n"
import { getStoredSettings, subscribeToSettings } from "~core/storage"
import { initAllowRightClickBackground } from "~features/allow-right-click/background"
import { initColorPickerBackground } from "~features/color-picker/background"
import { initContextMenuActionsBackground } from "~features/context-menu-actions/background"
import { initElementToysBackground } from "~features/element-toys/background"
import { initPictureInPictureBackground } from "~features/picture-in-picture/background"
import { initQuickHubBackground } from "~features/quick-hub/background"
import { initSuperDragBackground } from "~features/super-drag/background"

initAllowRightClickBackground().catch((err) => {
  console.error("Failed to initialize allow-right-click background service:", err)
})

initContextMenuActionsBackground().catch((err) => {
  console.error("Failed to initialize context-menu-actions background service:", err)
})

initSuperDragBackground().catch((err) => {
  console.error("Failed to initialize super-drag background service:", err)
})

initPictureInPictureBackground().catch((err) => {
  console.error("Failed to initialize picture-in-picture background service:", err)
})

if (isColorPickerSupported) {
  initColorPickerBackground().catch((err) => {
    console.error("Failed to initialize color-picker background service:", err)
  })
}

initElementToysBackground().catch((err) => {
  console.error("Failed to initialize element-toys background service:", err)
})

initQuickHubBackground().catch((err) => {
  console.error("Failed to initialize quick-hub background service:", err)
})

getStoredSettings()
  .then((settings) => setLocale(settings.language ?? "auto"))
  .catch(() => {})

subscribeToSettings((nextSettings) => {
  setLocale(nextSettings.language ?? "auto")
})
