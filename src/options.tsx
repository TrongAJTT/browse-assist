import { AppWindow, Info, Shield, Sliders } from "~components/icons"
import { useEffect, useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

import { GlobalDialogHost } from "~components/GlobalDialogHost"
import { FeatureModulesList } from "~components/options/FeatureModulesList"
import { ShortcutsTable } from "~components/options/ShortcutsTable"
import { StorageDangerZone } from "~components/options/StorageDangerZone"
import { SiteRulesManager } from "~components/SiteRulesManager"
import { AppIcon } from "~core/assets"
import { openExtensionPopup } from "~core/popupHelper"
import { clearAllExtensionData } from "~core/storage"
import {
  DEFAULT_SETTINGS,
  DEFAULT_SITE_RULES,
  STORAGE_KEYS,
  type FeatureKey,
  type FeatureSettings,
  type SiteRule
} from "~core/types"
import { I18nProvider } from "~core/i18nContext"
import { useI18n } from "~core/useI18n"
import { useThemeClass } from "~core/useThemeClass"

import "~style.css"

type SettingsSetter = (
  setter:
    | ((prev?: FeatureSettings, isHydrated?: boolean) => FeatureSettings)
    | FeatureSettings
) => Promise<void>

interface OptionsContentProps {
  settings: FeatureSettings | undefined
  setSettings: SettingsSetter
}

function OptionsPage() {
  const [settings, setSettings] = useStorage<FeatureSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  )

  return (
    <I18nProvider language={settings?.language ?? "auto"}>
      <OptionsContent settings={settings} setSettings={setSettings} />
    </I18nProvider>
  )
}

function OptionsContent({ settings, setSettings }: OptionsContentProps) {
  const { t } = useI18n()

  useEffect(() => {
    document.title = t("options.title")
  }, [t])

  const [siteRules, setSiteRules] = useStorage<SiteRule[]>(
    STORAGE_KEYS.SITE_RULES,
    DEFAULT_SITE_RULES
  )

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.hash === "#site-rules"
    ) {
      const target = document.getElementById("site-rules")
      target?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [])

  const [commands, setCommands] = useState<Record<string, string>>({})

  const loadCommands = () => {
    if (typeof chrome !== "undefined" && chrome.commands?.getAll) {
      chrome.commands.getAll((cmdList) => {
        const map: Record<string, string> = {}
        for (const cmd of cmdList) {
          if (cmd.name) {
            map[cmd.name] = cmd.shortcut || ""
          }
        }
        setCommands(map)
      })
    }
  }

  useEffect(() => {
    loadCommands()
    window.addEventListener("focus", loadCommands)
    return () => window.removeEventListener("focus", loadCommands)
  }, [])

  const resolved = settings ?? DEFAULT_SETTINGS
  const { themeClass } = useThemeClass(resolved.theme)

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("theme-dark", "theme-light")
      document.documentElement.classList.add(themeClass)
      document.body.className = `bg-app text-content-primary ${themeClass}`
    }
  }, [themeClass])

  const handleToggle = (key: FeatureKey) => {
    const isCurrentlyEnabled = resolved[key] ?? true
    const nextVal = !isCurrentlyEnabled
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      [key]: nextVal
    }))
  }

  const handleClearAllData = async () => {
    await clearAllExtensionData()
    await setSettings(DEFAULT_SETTINGS)
    loadCommands()
  }

  return (
    <div
      className={`min-h-screen bg-app text-content-primary font-sans antialiased p-8 select-none transition-colors duration-150 ${themeClass}`}>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-border-divider gap-4">
          <div className="flex items-center gap-3.5">
            <AppIcon className="w-12 h-12 rounded-2xl object-contain shadow-xl shadow-accent-glow ring-1 ring-border-subtle shrink-0" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-content-primary">
                {t("options.title")}
              </h1>
              <p className="text-sm text-content-muted mt-0.5">
                {t("options.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openExtensionPopup("main")}
              title={t("options.openPopupTip")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-content-secondary bg-app-surface hover:bg-app-surface-hover hover:text-content-primary border border-border-subtle rounded-xl transition-all shadow-sm cursor-pointer">
              <AppWindow className="w-3.5 h-3.5 text-accent" />
              <span>{t("options.openPopup")}</span>
            </button>

            <button
              type="button"
              onClick={() => openExtensionPopup("preferences")}
              title={t("options.preferencesTip")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-content-secondary bg-app-surface hover:bg-app-surface-hover hover:text-content-primary border border-border-subtle rounded-xl transition-all shadow-sm cursor-pointer">
              <Sliders className="w-3.5 h-3.5 text-accent" />
              <span>{t("options.preferences")}</span>
            </button>

            <button
              type="button"
              onClick={() => openExtensionPopup("about")}
              title={t("options.aboutTip")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-content-secondary bg-app-surface hover:bg-app-surface-hover hover:text-content-primary border border-border-subtle rounded-xl transition-all shadow-sm cursor-pointer">
              <Info className="w-3.5 h-3.5 text-status-info" />
              <span>{t("options.about")}</span>
            </button>
          </div>
        </header>

        <FeatureModulesList
          settings={resolved}
          commands={commands}
          onToggleFeature={handleToggle}
        />

        <ShortcutsTable settings={resolved} commands={commands} />

        {/* Per-Site Rules & Exclusions */}
        <section id="site-rules" className="mt-10 space-y-4 scroll-mt-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-accent" />
              <h2 className="text-base font-semibold text-content-primary">
                {t("siteRules.title")}
              </h2>
            </div>
            <p className="text-xs text-content-muted leading-relaxed">
              {t("siteRules.optionsDesc")}
            </p>
          </div>

          <SiteRulesManager
            variant="options"
            rules={siteRules ?? DEFAULT_SITE_RULES}
            onChangeRules={(updater) =>
              setSiteRules((prev) => updater(prev ?? DEFAULT_SITE_RULES))
            }
          />
        </section>

        <StorageDangerZone onClearAllData={handleClearAllData} />

        {/* Footer */}
        <footer className="mt-10 pt-6 border-t border-border-divider text-center text-xs text-content-faint">
          {t("options.storage.footer")}
        </footer>
      </div>

      <GlobalDialogHost />
    </div>
  )
}

export default OptionsPage
