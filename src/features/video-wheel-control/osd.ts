/**
 * Video Wheel Control - Shadow DOM On-Screen Display (OSD) & Time Formatting
 */

import { VIDEO_WHEEL_CONSTANTS } from "~core/constants"
import { createShadowHost } from "~core/shadowHost"
import { OVERLAY_Z_INDEX } from "~core/shadowTokens"
import type { VideoWheelControlConfig } from "~core/types"

export type OsdType =
  | "volume"
  | "speed"
  | "mute"
  | "fullscreen"
  | "seek"
  | "frame"
  | "boost"
  | "screenshot"

const OSD_ELEMENT_ID = "browse-assist-video-wheel-osd"
let osdHost: HTMLDivElement | null = null
let osdElement: HTMLElement | null = null
let osdHideTimeout: NodeJS.Timeout | null = null

/**
 * Format seconds to mm:ss or hh:mm:ss
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00"
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

function ensureOsdElement(): HTMLElement {
  if (osdHost && document.documentElement.contains(osdHost) && osdElement) {
    return osdElement
  }

  if (osdHost && osdHost.parentNode) {
    osdHost.parentNode.removeChild(osdHost)
  }

  const { host, shadow } = createShadowHost(
    "browse-assist-vwc-osd-host",
    OVERLAY_Z_INDEX.panel
  )
  osdHost = host

  const el = document.createElement("div")
  el.id = OSD_ELEMENT_ID
  el.setAttribute("data-browse-assist-internal", "true")
  el.style.cssText = `
    position: fixed;
    z-index: ${OVERLAY_Z_INDEX.panel};
    pointer-events: none;
    display: none;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: var(--ba-radius-pill);
    background: var(--ba-surface-glass);
    backdrop-filter: var(--ba-blur-md);
    -webkit-backdrop-filter: var(--ba-blur-md);
    border: 1px solid var(--ba-border);
    box-shadow: var(--ba-shadow-md);
    color: var(--ba-text-primary);
    font-family: var(--ba-font-sans);
    font-size: 12px;
    font-weight: 600;
    user-select: none;
    opacity: 0;
    transform: scale(0.94);
    transition: opacity var(--ba-duration-fast) ease-out, transform var(--ba-duration-fast) ease-out;
  `
  shadow.appendChild(el)
  osdElement = el
  return el
}

/**
 * Displays an on-screen display (OSD) feedback badge centered near the top edge of the target video.
 */
export function showOsd(
  video: HTMLVideoElement,
  type: OsdType,
  valueText: string,
  config: VideoWheelControlConfig,
  percent = 1
): void {
  if (!config.showOsd || typeof window === "undefined") return

  const osd = ensureOsdElement()
  const rect = video.getBoundingClientRect()

  const osdWidth = 140
  const targetX = Math.max(
    16,
    Math.min(
      window.innerWidth - osdWidth - 16,
      rect.left + rect.width / 2 - osdWidth / 2
    )
  )
  const targetY = Math.max(16, Math.min(window.innerHeight - 60, rect.top + 24))

  osd.style.left = `${targetX}px`
  osd.style.top = `${targetY}px`

  let iconSvg = ""
  let barColor = "#818cf8"
  let showBar = true

  if (type === "mute") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`
    barColor = "#f87171"
  } else if (type === "fullscreen") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`
    barColor = "#38bdf8"
  } else if (type === "speed") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    barColor = "#a78bfa"
  } else if (type === "seek") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/></svg>`
    barColor = "#34d399"
  } else if (type === "frame") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/><line x1="17" y1="17" x2="22" y2="17"/></svg>`
    barColor = "#fbbf24"
  } else if (type === "boost") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    barColor = "#f59e0b"
  } else if (type === "screenshot") {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`
    barColor = "#ec4899"
    showBar = false
  } else {
    iconSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`
  }

  const barPercent = Math.max(0, Math.min(100, Math.round(percent * 100)))

  osd.innerHTML = `
    <span style="display:flex;align-items:center;">${iconSvg}</span>
    <span style="min-width:44px;letter-spacing:0.01em;white-space:nowrap;">${valueText}</span>
    ${
      showBar
        ? `<div style="width:40px;height:4px;background:rgba(255,255,255,0.15);border-radius:9999px;overflow:hidden;flex-shrink:0;">
             <div style="width:${barPercent}%;height:100%;background:${barColor};border-radius:9999px;transition:width 0.08s ease-out;"></div>
           </div>`
        : ""
    }
  `

  osd.style.display = "flex"
  requestAnimationFrame(() => {
    osd.style.opacity = String(config.osdOpacity ?? 1)
    osd.style.transform = "scale(1)"
  })

  if (osdHideTimeout) clearTimeout(osdHideTimeout)
  osdHideTimeout = setTimeout(() => {
    osd.style.opacity = "0"
    osd.style.transform = "scale(0.94)"
    setTimeout(() => {
      if (osd.style.opacity === "0") {
        osd.style.display = "none"
      }
    }, 120)
  }, VIDEO_WHEEL_CONSTANTS.OSD_FADE_DURATION_MS)
}

export function destroyOsd(): void {
  if (osdHideTimeout) {
    clearTimeout(osdHideTimeout)
    osdHideTimeout = null
  }

  if (osdHost && osdHost.parentNode) {
    osdHost.parentNode.removeChild(osdHost)
  }
  osdHost = null
  osdElement = null
}
