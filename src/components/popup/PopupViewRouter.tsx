import { ExternalLink } from "~components/icons"
import type React from "react"

import { AboutView } from "~components/AboutView"
import { PreferencesSettingsView } from "~components/PreferencesSettingsView"
import { SiteRulesManager } from "~components/SiteRulesManager"
import { SubSettingsLayout } from "~components/SubSettingsLayout"
import { FeatureKeyContext } from "~core/siteExclusionContext"
import type { ActiveView, FeatureKey, SiteRule } from "~core/types"
import { useI18n } from "~core/useI18n"
import { AllowRightClickToggle } from "~features/allow-right-click/Toggle"
import { ColorPickerSettingsView } from "~features/color-picker/SettingsView"
import { ColorPickerToggle } from "~features/color-picker/Toggle"
import { ContextMenuActionsSettingsView } from "~features/context-menu-actions/SettingsView"
import { ContextMenuActionsToggle } from "~features/context-menu-actions/Toggle"
import { ElementToysSettingsView } from "~features/element-toys/SettingsView"
import { ElementToysToggle } from "~features/element-toys/Toggle"
import { ImageHoverPreviewSettingsView } from "~features/image-hover-preview/SettingsView"
import { ImageHoverPreviewToggle } from "~features/image-hover-preview/Toggle"
import { MouseZoomSettingsView } from "~features/mouse-zoom/SettingsView"
import { MouseZoomToggle } from "~features/mouse-zoom/Toggle"
import { PictureInPictureSettingsView } from "~features/picture-in-picture/SettingsView"
import { PictureInPictureToggle } from "~features/picture-in-picture/Toggle"
import { QuickHubSettingsView } from "~features/quick-hub/SettingsView"
import { QuickHubToggle } from "~features/quick-hub/Toggle"
import { QuickScrollSettingsView } from "~features/quick-scroll/SettingsView"
import { QuickScrollToggle } from "~features/quick-scroll/Toggle"
import { SmoothScrollSettingsView } from "~features/smooth-scroll/SettingsView"
import { SmoothScrollToggle } from "~features/smooth-scroll/Toggle"
import { SuperDragSettingsView } from "~features/super-drag/SettingsView"
import { SuperDragToggle } from "~features/super-drag/Toggle"
import { VideoWheelControlSettingsView } from "~features/video-wheel-control/SettingsView"
import { VideoWheelControlToggle } from "~features/video-wheel-control/Toggle"

interface PopupViewRouterProps {
  currentView: ActiveView
  onSelectView: (view: ActiveView) => void
  onTabReady: () => void
  filteredFeatures: FeatureKey[]
  activeViewMode: "list" | "grid"
  onResetFilters: () => void
  siteRules: SiteRule[]
  onChangeSiteRules: (updater: (prev: SiteRule[]) => SiteRule[]) => void
  currentTabUrl: string | null
  onOpenSiteRulesInOptions: () => void
  filterBar: React.ReactNode
}

export function PopupViewRouter({
  currentView,
  onSelectView,
  onTabReady,
  filteredFeatures,
  activeViewMode,
  onResetFilters,
  siteRules,
  onChangeSiteRules,
  currentTabUrl,
  onOpenSiteRulesInOptions,
  filterBar
}: PopupViewRouterProps) {
  const { t } = useI18n()

  const featureToggleMap: Record<FeatureKey, React.ReactNode> = {
    allowRightClick: <AllowRightClickToggle onReady={onTabReady} />,
    contextMenuActions: (
      <ContextMenuActionsToggle
        onConfigure={() => onSelectView("context-menu-actions-settings")}
      />
    ),
    superDrag: (
      <SuperDragToggle
        onConfigure={() => onSelectView("super-drag-settings")}
      />
    ),
    quickScroll: (
      <QuickScrollToggle
        onConfigure={() => onSelectView("quick-scroll-settings")}
      />
    ),
    pictureInPicture: (
      <PictureInPictureToggle
        onOpenSettings={() => onSelectView("picture-in-picture-settings")}
      />
    ),
    videoWheelControl: (
      <VideoWheelControlToggle
        onOpenSettings={() => onSelectView("video-wheel-control-settings")}
      />
    ),
    smoothScroll: (
      <SmoothScrollToggle
        onConfigure={() => onSelectView("smooth-scroll-settings")}
      />
    ),
    mouseZoom: (
      <MouseZoomToggle
        onConfigure={() => onSelectView("mouse-zoom-settings")}
      />
    ),
    colorPicker: (
      <ColorPickerToggle
        onConfigure={() => onSelectView("color-picker-settings")}
      />
    ),
    elementToys: (
      <ElementToysToggle
        onConfigure={() => onSelectView("element-toys-settings")}
      />
    ),
    quickHub: (
      <QuickHubToggle
        onConfigure={() => onSelectView("quick-hub-settings")}
      />
    ),
    imageHoverPreview: (
      <ImageHoverPreviewToggle
        onConfigure={() => onSelectView("image-hover-preview-settings")}
      />
    )
  }

  switch (currentView) {
    case "main":
      return (
        <div>
          {filterBar}
          {filteredFeatures.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-xs text-content-muted">
                {t("popup.noResults")}
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[11px] font-medium text-accent hover:underline">
                {t("popup.resetFilters")}
              </button>
            </div>
          ) : (
            <main
              className={
                activeViewMode === "grid"
                  ? "grid grid-cols-2 gap-2 py-0.5"
                  : "divide-y divide-border-divider"
              }>
              {filteredFeatures.map((key) => (
                <FeatureKeyContext.Provider key={key} value={key}>
                  {featureToggleMap[key]}
                </FeatureKeyContext.Provider>
              ))}
            </main>
          )}
        </div>
      )
    case "context-menu-actions-settings":
      return (
        <ContextMenuActionsSettingsView
          onBack={() => onSelectView("main")}
        />
      )
    case "super-drag-settings":
      return <SuperDragSettingsView onBack={() => onSelectView("main")} />
    case "quick-scroll-settings":
      return <QuickScrollSettingsView onBack={() => onSelectView("main")} />
    case "picture-in-picture-settings":
      return (
        <PictureInPictureSettingsView onBack={() => onSelectView("main")} />
      )
    case "video-wheel-control-settings":
      return (
        <VideoWheelControlSettingsView onBack={() => onSelectView("main")} />
      )
    case "smooth-scroll-settings":
      return <SmoothScrollSettingsView onBack={() => onSelectView("main")} />
    case "mouse-zoom-settings":
      return <MouseZoomSettingsView onBack={() => onSelectView("main")} />
    case "color-picker-settings":
      return <ColorPickerSettingsView onBack={() => onSelectView("main")} />
    case "element-toys-settings":
      return <ElementToysSettingsView onBack={() => onSelectView("main")} />
    case "quick-hub-settings":
      return <QuickHubSettingsView onBack={() => onSelectView("main")} />
    case "image-hover-preview-settings":
      return (
        <ImageHoverPreviewSettingsView onBack={() => onSelectView("main")} />
      )
    case "site-rules":
      return (
        <SubSettingsLayout
          title={t("siteRules.title")}
          onBack={() => onSelectView("main")}
          rightActions={
            <button
              type="button"
              onClick={onOpenSiteRulesInOptions}
              title={t("siteRules.openInOptionsTip")}
              className="p-1.5 rounded-lg text-content-muted hover:text-content-primary hover:bg-app-surface transition-colors">
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          }>
          <SiteRulesManager
            variant="popup"
            rules={siteRules}
            onChangeRules={onChangeSiteRules}
            currentUrl={currentTabUrl}
          />
        </SubSettingsLayout>
      )
    case "preferences":
      return <PreferencesSettingsView onBack={() => onSelectView("main")} />
    case "about":
    default:
      return <AboutView onBack={() => onSelectView("main")} />
  }
}
