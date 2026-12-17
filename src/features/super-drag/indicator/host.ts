/**
 * Super Drag - Shadow DOM Host Lifecycle
 */

import { createShadowHost } from "~core/shadowHost"

let superDragHost: HTMLDivElement | null = null
let superDragShadow: ShadowRoot | null = null

export function ensureSuperDragShadow(): ShadowRoot {
  if (
    superDragHost &&
    superDragShadow &&
    document.documentElement.contains(superDragHost)
  ) {
    return superDragShadow
  }
  if (superDragHost && superDragHost.parentNode) {
    superDragHost.parentNode.removeChild(superDragHost)
  }
  const { host, shadow } = createShadowHost("browse-assist-super-drag-host")
  superDragHost = host
  superDragShadow = shadow
  return shadow
}

export function destroySuperDragShadow(): void {
  if (superDragHost && superDragHost.parentNode) {
    superDragHost.parentNode.removeChild(superDragHost)
  }
  superDragHost = null
  superDragShadow = null
}
