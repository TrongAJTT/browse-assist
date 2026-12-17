import { AlertTriangle, Check, Trash2, X } from "lucide-react"
import { useEffect, useState } from "react"

import { useI18n } from "~core/useI18n"

interface StorageDangerZoneProps {
  onClearAllData: () => Promise<void>
}

export function StorageDangerZone({ onClearAllData }: StorageDangerZoneProps) {
  const { t } = useI18n()
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [showSuccessBanner, setShowSuccessBanner] = useState(false)

  useEffect(() => {
    if (!showConfirmModal) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isClearing) {
        setShowConfirmModal(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [showConfirmModal, isClearing])

  useEffect(() => {
    if (!showSuccessBanner) return
    const timer = setTimeout(() => setShowSuccessBanner(false), 5000)
    return () => clearTimeout(timer)
  }, [showSuccessBanner])

  const handleConfirmClear = async () => {
    setIsClearing(true)
    try {
      await onClearAllData()
      setShowConfirmModal(false)
      setShowSuccessBanner(true)
    } catch (err) {
      console.error("Failed to wipe extension data:", err)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <>
      <section className="mt-10 p-6 rounded-2xl bg-status-danger-subtle/30 border border-status-danger-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-content-primary">
                {t("options.storage.title")}
              </h2>
            </div>
            <p className="text-xs text-content-muted leading-relaxed max-w-xl">
              {t("options.storage.desc")}
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-status-danger bg-status-danger-subtle hover:bg-status-danger-subtle/80 active:bg-status-danger-subtle border border-status-danger-border hover:border-status-danger rounded-xl transition-all shadow-sm">
              <Trash2 className="w-3.5 h-3.5 text-status-danger" />
              <span>{t("options.storage.clearAll")}</span>
            </button>
          </div>
        </div>

        {showSuccessBanner && (
          <div className="mt-4 flex items-center justify-between p-3.5 rounded-xl bg-status-success-subtle border border-status-success-border text-status-success text-xs animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-status-success shrink-0" />
              <span>{t("options.storage.cleared")}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowSuccessBanner(false)}
              className="p-1 hover:bg-status-success-subtle rounded-lg text-status-success transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-app-backdrop backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => !isClearing && setShowConfirmModal(false)}>
          <div
            className="w-full max-w-md rounded-2xl bg-app-elevated border border-border-subtle shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150 select-text"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-status-danger-subtle border border-status-danger-border text-status-danger shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-content-primary tracking-tight">
                  {t("options.modal.title")}
                </h3>
                <p className="text-xs text-content-muted mt-1 leading-relaxed">
                  {t("options.modal.body")}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-app-surface border border-border-subtle text-xs text-content-muted space-y-2">
              <div className="font-semibold text-content-primary">
                {t("options.modal.listHeader")}
              </div>
              <ul className="list-disc list-inside space-y-1 pl-1 text-content-muted">
                <li>{t("options.modal.item1")}</li>
                <li>{t("options.modal.item2")}</li>
                <li>{t("options.modal.item3")}</li>
                <li>{t("options.modal.item4")}</li>
              </ul>
            </div>

            <div className="text-xs text-status-warning font-medium">
              {t("options.modal.warning")}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border-divider">
              <button
                type="button"
                disabled={isClearing}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold text-content-secondary bg-app-surface hover:bg-app-surface-hover hover:text-content-primary border border-border-subtle rounded-xl transition-all disabled:opacity-50">
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={isClearing}
                onClick={handleConfirmClear}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-status-danger-hover hover:opacity-90 active:scale-[0.98] rounded-xl transition-all shadow-md disabled:opacity-50">
                {isClearing ? (
                  <span>{t("options.modal.clearing")}</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t("options.modal.confirm")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
