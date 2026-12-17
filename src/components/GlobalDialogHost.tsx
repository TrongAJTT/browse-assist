import { Check, Copy, HelpCircle, X } from "~components/icons"
import type React from "react"
import { useState } from "react"

import { t } from "~core/i18nUi"
import { useI18n } from "~core/useI18n"

export interface DialogOptions {
  title: string
  icon?: React.ReactNode
  content: React.ReactNode
  confirmText?: string
  cancelText?: string
}

// Global modal state holder
let showDialogHandler: ((options: DialogOptions) => Promise<boolean>) | null =
  null

/**
 * Programmatic imperative API to show a modal dialog from anywhere in the popup.
 * Returns a Promise that resolves to true (confirmed) or false (cancelled/closed).
 */
export function showGlobalDialog(options: DialogOptions): Promise<boolean> {
  if (!showDialogHandler) {
    console.warn("GlobalDialogHost is not mounted yet.")
    return Promise.resolve(false)
  }
  return showDialogHandler(options)
}

/**
 * Shows the Firefox shortcut guide dialog modal.
 */
export function showFirefoxShortcutGuide(): Promise<boolean> {
  return showGlobalDialog({
    title: t("dialogs.firefoxGuide.title"),
    icon: <HelpCircle className="w-5 h-5 text-status-info" />,
    content: <FirefoxShortcutGuideContent />
  })
}

/**
 * Rich content component for the Firefox Shortcut Guide matching the user's design.
 */
const FirefoxShortcutGuideContent: React.FC = () => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const handleCopyAddons = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText("about:addons")
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Ignore clipboard error
    }
  }

  return (
    <div className="space-y-3 text-xs text-content-secondary leading-relaxed select-text">
      <p>{t("dialogs.firefoxGuide.intro")}</p>

      <ol className="space-y-2 list-none pl-0">
        <li className="flex items-start gap-2">
          <span className="font-semibold text-content-primary shrink-0">
            1.
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span>{t("dialogs.firefoxGuide.step1Prefix")}</span>
            <button
              type="button"
              onClick={handleCopyAddons}
              title={t("dialogs.firefoxGuide.copyUrlTip")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-status-info-subtle hover:opacity-85 text-status-info border border-status-info-border font-mono text-[11px] transition-all cursor-pointer">
              <span>about:addons</span>
              {copied ? (
                <Check className="w-3 h-3 text-status-success" />
              ) : (
                <Copy className="w-3 h-3 text-status-info opacity-75" />
              )}
            </button>
          </div>
        </li>

        <li className="flex items-start gap-2">
          <span className="font-semibold text-content-primary shrink-0">
            2.
          </span>
          <span>
            {t("dialogs.firefoxGuide.step2Prefix")}{" "}
            <strong className="text-content-primary">
              {t("dialogs.firefoxGuide.step2Target")}
            </strong>{" "}
            {t("dialogs.firefoxGuide.step2Suffix")}
          </span>
        </li>

        <li className="flex items-start gap-2">
          <span className="font-semibold text-content-primary shrink-0">
            3.
          </span>
          <span>
            {t("dialogs.firefoxGuide.step3Prefix")}{" "}
            <strong className="text-content-primary">
              {t("dialogs.firefoxGuide.step3Target")}
            </strong>{" "}
            {t("dialogs.firefoxGuide.step3Suffix")}
          </span>
        </li>

        <li className="flex items-start gap-2">
          <span className="font-semibold text-content-primary shrink-0">
            4.
          </span>
          <span>
            {t("dialogs.firefoxGuide.step4Prefix")}{" "}
            <strong className="text-content-primary">
              {t("common.appName")}
            </strong>{" "}
            {t("dialogs.firefoxGuide.step4Suffix")}
          </span>
        </li>
      </ol>
    </div>
  )
}

/**
 * Root Dialog Host Component to mount at the root of popup.tsx.
 */
export const GlobalDialogHost: React.FC = () => {
  const { t } = useI18n()
  const [currentDialog, setCurrentDialog] = useState<DialogOptions | null>(null)
  const [resolver, setResolver] = useState<((val: boolean) => void) | null>(
    null
  )

  useState(() => {
    showDialogHandler = (opts: DialogOptions) => {
      return new Promise<boolean>((resolve) => {
        setCurrentDialog(opts)
        setResolver(() => resolve)
      })
    }
  })

  const handleClose = (result: boolean) => {
    if (resolver) {
      resolver(result)
    }
    setCurrentDialog(null)
    setResolver(null)
  }

  if (!currentDialog) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-app-backdrop backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm rounded-2xl bg-app-elevated border border-border-subtle shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-divider bg-app-surface/30">
          <div className="flex items-center gap-2">
            {currentDialog.icon}
            <h3 className="text-xs font-bold text-content-primary tracking-tight">
              {currentDialog.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="p-1 rounded-lg text-content-muted hover:text-content-primary hover:bg-app-surface-hover transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4">{currentDialog.content}</div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-border-divider bg-app-surface/20">
          <button
            type="button"
            onClick={() => handleClose(true)}
            className="px-3.5 py-1.5 rounded-xl bg-accent-hover text-white text-xs font-semibold shadow-sm hover:brightness-105 active:scale-95 transition-all">
            {currentDialog.confirmText || t("common.gotIt")}
          </button>
        </div>
      </div>
    </div>
  )
}
