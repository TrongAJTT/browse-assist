import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"

import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"

import { GlobalDialogHost } from "~components/GlobalDialogHost"
import { ActivePiPBanner } from "~components/popup/ActivePiPBanner"
import { FeatureFilterBar } from "~components/popup/FeatureFilterBar"
import { PopupHeader } from "~components/popup/PopupHeader"
import { PopupViewRouter } from "~components/popup/PopupViewRouter"
import { isColorPickerSupported } from "~core/browserDetect"
import {
  FEATURE_CATALOG,
  getLocalizedFeatureMeta,
  type FeatureCategory
} from "~core/featureCatalog"
import {
  MESSAGE_TYPES,
  getActiveTab,
  sendToBackground
} from "~core/messaging"
import { SiteExclusionContext } from "~core/siteExclusionContext"
import { extractHostname, getUrlExclusionSummary } from "~core/siteRules"
import {
  DEFAULT_FEATURE_LAYOUT_CONFIG,
  DEFAULT_POPUP_NAVIGATION_CONFIG,
  DEFAULT_SETTINGS,
  DEFAULT_SITE_RULES,
  STORAGE_KEYS,
  normalizeFeatureHidden,
  normalizeFeatureOrder,
  type ActiveView,
  type FeatureKey,
  type FeatureSettings,
  type SiteRule
} from "~core/types"
import { I18nProvider } from "~core/i18nContext"
import { useI18n } from "~core/useI18n"
import { useThemeClass } from "~core/useThemeClass"
import { ViewModeContext } from "~core/viewModeContext"

import "~style.css"

const sessionStorage = new Storage({ area: "local" })

type SettingsSetter = (
  setter:
    | ((prev?: FeatureSettings, isHydrated?: boolean) => FeatureSettings)
    | FeatureSettings
) => Promise<void>

interface IndexPopupContentProps {
  settings: FeatureSettings | undefined
  setSettings: SettingsSetter
}

function IndexPopup() {
  const [settings, setSettings] = useStorage<FeatureSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  )

  return (
    <I18nProvider language={settings?.language ?? "auto"}>
      <IndexPopupContent settings={settings} setSettings={setSettings} />
    </I18nProvider>
  )
}

function IndexPopupContent({
  settings,
  setSettings
}: IndexPopupContentProps) {
  const { t } = useI18n()

  useEffect(() => {
    document.title = t("common.appName")
  }, [t])

  const urlParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null
  const initialViewFromUrl =
    (urlParams?.get("view") as ActiveView | null) || null
  const initialSiteUrlFromUrl = urlParams?.get("siteUrl") || null

  const [currentView, setCurrentView] = useState<ActiveView>(
    initialViewFromUrl || "main"
  )
  const [isTabReady, setIsTabReady] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<
    FeatureCategory | "all"
  >("all")
  const isInitialMount = useRef(true)

  const [siteRules, setSiteRules] = useStorage<SiteRule[]>(
    STORAGE_KEYS.SITE_RULES,
    DEFAULT_SITE_RULES
  )
  const [currentTabUrl, setCurrentTabUrl] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function resolveCurrentTabUrl() {
      const tab = await getActiveTab()
      if (!cancelled && tab?.url && extractHostname(tab.url)) {
        setCurrentTabUrl(tab.url)
        return
      }
      if (
        !cancelled &&
        initialSiteUrlFromUrl &&
        extractHostname(initialSiteUrlFromUrl)
      ) {
        setCurrentTabUrl(initialSiteUrlFromUrl)
        return
      }
      try {
        const stored = await sessionStorage.get<{
          siteUrl?: string
        }>(STORAGE_KEYS.LAST_VIEW)
        if (!cancelled && stored?.siteUrl && extractHostname(stored.siteUrl)) {
          setCurrentTabUrl(stored.siteUrl)
        }
      } catch {
        // Ignore storage read errors
      }
    }
    resolveCurrentTabUrl()
    return () => {
      cancelled = true
    }
  }, [initialSiteUrlFromUrl])

  const resolvedSiteRules = siteRules ?? DEFAULT_SITE_RULES
  const currentHostname = useMemo(
    () => (currentTabUrl ? extractHostname(currentTabUrl) : null),
    [currentTabUrl]
  )
  const currentSiteSummary = useMemo(() => {
    if (!currentTabUrl) {
      return { isFullyPaused: false, blockedFeatures: new Set<FeatureKey>() }
    }
    return getUrlExclusionSummary(currentTabUrl, resolvedSiteRules)
  }, [currentTabUrl, resolvedSiteRules])

  const siteExclusionValue = useMemo(
    () => ({
      isFullyPaused: currentSiteSummary.isFullyPaused,
      blockedFeatures: currentSiteSummary.blockedFeatures,
      hostname: currentHostname,
      onOpenSiteRules: () => setCurrentView("site-rules")
    }),
    [currentSiteSummary, currentHostname]
  )

  const openSiteRulesInOptions = () => {
    if (
      typeof chrome !== "undefined" &&
      chrome.runtime?.getURL &&
      chrome.tabs?.create
    ) {
      chrome.tabs.create({
        url: chrome.runtime.getURL("options.html#site-rules")
      })
      window.close()
    }
  }

  const popupNav = settings?.popupNavigation ?? DEFAULT_POPUP_NAVIGATION_CONFIG
  const navRef = useRef(popupNav)
  navRef.current = popupNav

  // Restore last view on mount if enabled and within session timeout
  useEffect(() => {
    if (initialViewFromUrl) {
      isInitialMount.current = false
      return
    }

    async function restoreView() {
      try {
        const stored = await sessionStorage.get<{
          view: ActiveView
          timestamp: number
        }>(STORAGE_KEYS.LAST_VIEW)

        if (!stored?.view || stored.view === "main") {
          isInitialMount.current = false
          return
        }

        const nav = navRef.current
        const timeout = nav?.sessionTimeoutMinutes ?? 10

        const elapsed = (Date.now() - stored.timestamp) / 1000 / 60
        if (elapsed <= timeout) {
          setCurrentView(stored.view)
        } else {
          await sessionStorage.remove(STORAGE_KEYS.LAST_VIEW).catch(() => {})
        }
      } catch (err) {
        console.error("Failed to restore last view:", err)
      } finally {
        isInitialMount.current = false
      }
    }
    restoreView()
  }, [initialViewFromUrl])

  // Persist current view when it changes
  useEffect(() => {
    if (isInitialMount.current) return

    const nav = navRef.current
    if (!nav.rememberLastView) {
      sessionStorage.remove(STORAGE_KEYS.LAST_VIEW).catch(() => {})
      return
    }

    if (currentView === "main") {
      sessionStorage.remove(STORAGE_KEYS.LAST_VIEW).catch(() => {})
    } else {
      sessionStorage
        .set(STORAGE_KEYS.LAST_VIEW, {
          view: currentView,
          timestamp: Date.now()
        })
        .catch(() => {})
    }
  }, [currentView, popupNav.rememberLastView])

  const [activePiP, setActivePiP] = useState<{
    tabId: number
    title: string
  } | null>(null)

  const orderedFeatures = useMemo(() => {
    const layout = settings?.featureLayout ?? DEFAULT_FEATURE_LAYOUT_CONFIG
    const fullOrder = normalizeFeatureOrder(layout.order)
    const hiddenSet = new Set(normalizeFeatureHidden(layout.hidden))
    return fullOrder.filter(
      (k) => !hiddenSet.has(k) && (k !== "colorPicker" || isColorPickerSupported)
    )
  }, [settings?.featureLayout])

  const showSearchAndFilter = Boolean(popupNav.showSearchAndFilter)

  const filteredFeatures = useMemo(() => {
    if (!showSearchAndFilter) {
      return orderedFeatures
    }
    const query = searchQuery.trim().toLowerCase()
    return orderedFeatures.filter((key) => {
      const base = FEATURE_CATALOG[key]
      if (!base) return false
      if (selectedCategory !== "all" && base.category !== selectedCategory) {
        return false
      }
      if (!query) return true
      const meta = getLocalizedFeatureMeta(key)
      return (
        meta.title.toLowerCase().includes(query) ||
        meta.description.toLowerCase().includes(query)
      )
    })
  }, [orderedFeatures, searchQuery, selectedCategory, showSearchAndFilter])

  const activeViewMode = settings?.viewMode ?? DEFAULT_SETTINGS.viewMode ?? "list"

  const handleToggleViewMode = () => {
    const nextMode = activeViewMode === "grid" ? "list" : "grid"
    setSettings((prev) => ({
      ...(prev ?? DEFAULT_SETTINGS),
      viewMode: nextMode
    }))
  }

  // Query background for active PiP session
  useEffect(() => {
    sendToBackground(MESSAGE_TYPES.GET_ACTIVE_PIP_SESSION).then((response) => {
      if (response?.session) {
        setActivePiP(response.session)
      }
    })
  }, [])

  const handleFocusPiPTab = async () => {
    await sendToBackground(MESSAGE_TYPES.FOCUS_PIP_TAB)
    window.close()
  }

  const handleClosePiP = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await sendToBackground(MESSAGE_TYPES.CLOSE_PIP)
    setActivePiP(null)
  }

  // Fallback: Ensure popup renders even if AllowRightClickToggle isn't mounted
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTabReady(true)
    }, 150)
    return () => clearTimeout(timer)
  }, [])

  const isHydrated =
    (isTabReady || currentView !== "main") && settings !== undefined

  const { themeClass } = useThemeClass(settings?.theme)

  return (
    <div
      className={`w-[444px] h-[600px] bg-app text-content-primary font-sans select-none antialiased flex flex-col overflow-hidden transition-opacity duration-150 ${themeClass} ${
        isHydrated ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}>
      <PopupHeader
        currentView={currentView}
        onSelectView={setCurrentView}
        onOpenSiteRulesInOptions={openSiteRulesInOptions}
        isSiteFullyPaused={currentSiteSummary.isFullyPaused}
        blockedFeaturesCount={currentSiteSummary.blockedFeatures.size}
      />

      <div className="px-4 py-2.5 pb-3.5 flex-1 overflow-y-auto">
        {activePiP && currentView === "main" && (
          <ActivePiPBanner
            title={activePiP.title}
            onFocusTab={handleFocusPiPTab}
            onClosePiP={handleClosePiP}
          />
        )}

        <ViewModeContext.Provider value={activeViewMode}>
          <SiteExclusionContext.Provider value={siteExclusionValue}>
            <PopupViewRouter
              currentView={currentView}
              onSelectView={setCurrentView}
              onTabReady={() => setIsTabReady(true)}
              filteredFeatures={filteredFeatures}
              activeViewMode={activeViewMode}
              onResetFilters={() => {
                setSearchQuery("")
                setSelectedCategory("all")
              }}
              siteRules={resolvedSiteRules}
              onChangeSiteRules={(updater) =>
                setSiteRules((prev) => updater(prev ?? DEFAULT_SITE_RULES))
              }
              currentTabUrl={currentTabUrl}
              onOpenSiteRulesInOptions={openSiteRulesInOptions}
              filterBar={
                showSearchAndFilter ? (
                  <FeatureFilterBar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    activeViewMode={activeViewMode}
                    onToggleViewMode={handleToggleViewMode}
                  />
                ) : null
              }
            />
          </SiteExclusionContext.Provider>
        </ViewModeContext.Provider>
      </div>

      <GlobalDialogHost />
    </div>
  )
}

export default IndexPopup
