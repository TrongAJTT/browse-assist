import {
  Coffee,
  ExternalLink,
  GitBranch,
  Heart,
  HelpCircle,
  QrCode,
  Settings as SettingsIcon,
  Shield
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { AppIcon } from "~core/assets"
import { DONATE_OPTIONS } from "~core/constants"
import type { ActiveView } from "~core/types"
import { useI18n } from "~core/useI18n"

interface PopupHeaderProps {
  currentView: ActiveView
  onSelectView: (view: ActiveView) => void
  onOpenSiteRulesInOptions: () => void
  isSiteFullyPaused: boolean
  blockedFeaturesCount: number
}

function getDonateIcon(iconName: string) {
  switch (iconName) {
    case "coffee":
      return <Coffee className="w-3.5 h-3.5 text-amber-400" />
    case "github":
      return <GitBranch className="w-3.5 h-3.5 text-content-secondary" />
    case "qr":
      return <QrCode className="w-3.5 h-3.5 text-emerald-400" />
    default:
      return <Heart className="w-3.5 h-3.5 text-rose-400" />
  }
}

export function PopupHeader({
  currentView,
  onSelectView,
  onOpenSiteRulesInOptions,
  isSiteFullyPaused,
  blockedFeaturesCount
}: PopupHeaderProps) {
  const { t } = useI18n()
  const [isDonateOpen, setIsDonateOpen] = useState(false)
  const donateMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (donateMenuRef.current && !donateMenuRef.current.contains(target)) {
        setIsDonateOpen(false)
      }
    }
    if (isDonateOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isDonateOpen])

  return (
    <header className="px-4 py-3 bg-app-header border-b border-border-divider flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <AppIcon className="w-8 h-8 rounded-md shadow-md shadow-accent-glow" />
        <div>
          <h1 className="text-sm font-bold tracking-tight text-content-primary leading-none">
            {t("common.appName")}
          </h1>
          <p className="text-[11px] text-content-muted font-normal mt-1">
            {t("common.appSlogan")}
          </p>
        </div>
      </div>

      {/* Action icons: Site Rules, Preferences, About & Donate */}
      <div className="flex items-center gap-1">
        {/* Site Rules Button (Click: Popup view, Shift+Click: Options #site-rules) */}
        <button
          type="button"
          title={t("siteRules.appBarTip")}
          onClick={(e) => {
            if (e.shiftKey) {
              onOpenSiteRulesInOptions()
              return
            }
            onSelectView("site-rules")
          }}
          className={`relative p-1.5 rounded-lg transition-all focus:outline-none ${
            currentView === "site-rules"
              ? "bg-accent-subtle text-accent ring-1 ring-accent-glow"
              : "text-content-muted hover:text-content-primary hover:bg-app-surface active:scale-95"
          }`}>
          <Shield className="w-4 h-4" />
          {(isSiteFullyPaused || blockedFeaturesCount > 0) && (
            <span
              className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                isSiteFullyPaused ? "bg-status-danger" : "bg-status-warning"
              }`}
            />
          )}
        </button>

        {/* Preferences / Settings Button */}
        <button
          type="button"
          title={t("popup.tooltips.preferencesAndTheme")}
          onClick={() => onSelectView("preferences")}
          className={`p-1.5 rounded-lg transition-all focus:outline-none ${
            currentView === "preferences"
              ? "bg-accent-subtle text-accent ring-1 ring-accent-glow"
              : "text-content-muted hover:text-content-primary hover:bg-app-surface active:scale-95"
          }`}>
          <SettingsIcon className="w-4 h-4" />
        </button>

        {/* About Button */}
        <button
          type="button"
          title={t("popup.tooltips.about")}
          onClick={() => onSelectView("about")}
          className={`p-1.5 rounded-lg transition-all focus:outline-none ${
            currentView === "about"
              ? "bg-accent-subtle text-accent ring-1 ring-accent-glow"
              : "text-content-muted hover:text-content-primary hover:bg-app-surface active:scale-95"
          }`}>
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Donate Button & Dropdown (Last item) */}
        <div className="relative" ref={donateMenuRef}>
          <button
            type="button"
            title={t("popup.tooltips.supportDonate")}
            onClick={() => setIsDonateOpen((prev) => !prev)}
            className={`p-1.5 rounded-lg transition-all focus:outline-none ${
              isDonateOpen
                ? "bg-status-danger-subtle text-status-danger ring-1 ring-status-danger-border"
                : "text-content-muted hover:text-status-danger hover:bg-app-surface active:scale-95"
            }`}>
            <Heart className="w-4 h-4 fill-current/20" />
          </button>

          {isDonateOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl bg-app-elevated border border-border-subtle shadow-xl shadow-black/40 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1 text-[10px] font-semibold text-content-muted tracking-wider uppercase border-b border-border-divider mb-1">
                {t("popup.supportTitle")}
              </div>
              {DONATE_OPTIONS.map((option) => (
                <a
                  key={option.id}
                  href={option.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t(option.descriptionKey)}
                  onClick={() => setIsDonateOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs text-content-secondary hover:text-content-primary hover:bg-app-surface transition-colors">
                  <div className="flex items-center gap-2">
                    {getDonateIcon(option.iconName)}
                    <span className="font-medium">
                      {option.labelKey ? t(option.labelKey) : option.label}
                    </span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-content-muted" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
