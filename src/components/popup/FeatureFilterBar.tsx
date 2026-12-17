import { LayoutGrid, List, Search, X } from "~components/icons"

import {
  FEATURE_CATEGORIES,
  type FeatureCategory
} from "~core/featureCatalog"
import { useI18n } from "~core/useI18n"

interface FeatureFilterBarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  selectedCategory: FeatureCategory | "all"
  onCategoryChange: (category: FeatureCategory | "all") => void
  activeViewMode: "list" | "grid"
  onToggleViewMode: () => void
}

export function FeatureFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  activeViewMode,
  onToggleViewMode
}: FeatureFilterBarProps) {
  const { t } = useI18n()

  return (
    <div className="mb-2.5 space-y-2">
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-content-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("popup.searchPlaceholder")}
            className="w-full h-7 pl-8 pr-7 text-xs rounded-lg bg-app-surface border border-border-subtle text-content-primary placeholder:text-content-muted focus:outline-none focus:border-accent/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              title={t("common.clear")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-content-muted hover:text-content-primary transition-colors">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleViewMode}
          title={
            activeViewMode === "grid"
              ? t("popup.switchToList")
              : t("popup.switchToGrid")
          }
          className="h-7 w-7 shrink-0 flex items-center justify-center rounded-lg bg-app-surface border border-border-subtle text-content-muted hover:text-content-primary hover:border-accent/40 active:scale-95 transition-all">
          {activeViewMode === "grid" ? (
            <List className="w-3.5 h-3.5" />
          ) : (
            <LayoutGrid className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {FEATURE_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-accent-subtle text-accent border border-accent/30"
                  : "text-content-muted hover:text-content-primary hover:bg-app-surface border border-transparent"
              }`}>
              {t(`popup.categories.${cat.id}`)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
