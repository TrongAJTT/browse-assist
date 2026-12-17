import {
  OVERLAY_Z_INDEX,
  SHADOW_BASE_CSS,
  type OverlayTheme
} from "./shadowTokens"

export interface CreateShadowHostOptions {
  zIndex?: number
  mode?: ShadowRootMode
  theme?: OverlayTheme
  hostCssText?: string
}

/**
 * Updates the active `--ba-*` color theme on a Shadow DOM overlay host.
 */
export function applyShadowTheme(
  host: HTMLElement | null,
  theme: OverlayTheme
): void {
  if (!host) return
  host.setAttribute("data-ba-theme", theme)
}

/**
 * Creates a CSS-isolated Shadow DOM host appended to `document.documentElement`
 * with standardized `--ba-*` design tokens and reset rules injected automatically.
 */
export function createShadowHost(
  id: string,
  zIndexOrOptions: number | CreateShadowHostOptions = OVERLAY_Z_INDEX.hud
): { host: HTMLDivElement; shadow: ShadowRoot } {
  const options: CreateShadowHostOptions =
    typeof zIndexOrOptions === "number"
      ? { zIndex: zIndexOrOptions }
      : zIndexOrOptions

  const zIndex = options.zIndex ?? OVERLAY_Z_INDEX.hud
  const mode = options.mode ?? "open"
  const theme = options.theme ?? "dark"

  const existing = document.getElementById(id)
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing)
  }

  const host = document.createElement("div")
  host.id = id
  host.setAttribute("data-browse-assist-internal", "true")
  applyShadowTheme(host, theme)
  host.style.cssText =
    options.hostCssText ??
    `
    all: initial;
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    z-index: ${zIndex};
    pointer-events: none;
  `

  const shadow = host.attachShadow({ mode })
  const baseStyle = document.createElement("style")
  baseStyle.setAttribute("data-ba-base", "true")
  baseStyle.textContent = SHADOW_BASE_CSS
  shadow.appendChild(baseStyle)
  document.documentElement.appendChild(host)

  return { host, shadow }
}
