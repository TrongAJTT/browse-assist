import { PictureInPicture2, X } from "~components/icons"
import type React from "react"

import { useI18n } from "~core/useI18n"

interface ActivePiPBannerProps {
  title: string
  onFocusTab: () => void
  onClosePiP: (e: React.MouseEvent) => void
}

export function ActivePiPBanner({
  title,
  onFocusTab,
  onClosePiP
}: ActivePiPBannerProps) {
  const { t } = useI18n()

  return (
    <div
      onClick={onFocusTab}
      title={t("popup.tooltips.jumpToVideoTab")}
      className="mb-2 py-1.5 px-2.5 rounded-lg bg-accent-subtle border border-accent/40 hover:border-accent transition-all cursor-pointer group flex items-center justify-between gap-2.5 shadow-lg shadow-black/20">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="p-1 text-accent group-hover:scale-105 transition-transform shrink-0">
          <PictureInPicture2 className="w-4 h-4 animate-pulse" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent leading-none">
            {t("popup.pipBannerTitle")}
          </span>
          <span className="text-xs font-semibold text-content-primary truncate mt-0.5 group-hover:text-accent transition-colors">
            {title}
          </span>
        </div>
      </div>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onClosePiP}
          title={t("popup.tooltips.exitPipWindow")}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-content-secondary bg-app-elevated border border-border-subtle px-2.5 py-1 rounded-lg transition-all duration-150 hover:bg-status-danger-hover hover:text-white hover:border-status-danger hover:shadow-md hover:scale-[1.02] active:scale-95 focus:outline-none focus:ring-2 focus:ring-status-danger-border">
          <X className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{t("popup.pipExit")}</span>
        </button>
      </div>
    </div>
  )
}
