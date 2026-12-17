/**
 * Shadow DOM visual pan zone and full-viewport cursor backdrop for Quick Scroll.
 */

import type { PanSample } from "./panPhysics"
import { DOWN_ARROW_SVG, UP_ARROW_SVG } from "./styles"

const PAN_ZONE_HALF_HEIGHT_PX = 58
const PAN_PUCK_MAX_OFFSET_PX = 26

export interface PanOverlayShowOptions {
  originY: number
  edge: "left" | "right"
  ariaLabel: string
}

export interface PanOverlayController {
  show: (options: PanOverlayShowOptions) => void
  update: (sample: PanSample) => void
  hide: () => void
  destroy: () => void
}

/**
 * Creates and manages the pan backdrop and unified vertical pan track inside Shadow DOM.
 */
export function createPanOverlay(
  shadowRoot: ShadowRoot
): PanOverlayController {
  const backdrop = document.createElement("div")
  backdrop.className = "qs-pan-backdrop qs-hidden"

  const zone = document.createElement("div")
  zone.className = "qs-pan-zone qs-hidden"
  zone.setAttribute("role", "slider")
  zone.setAttribute("aria-orientation", "vertical")
  zone.setAttribute("data-direction", "idle")

  const upIndicator = document.createElement("div")
  upIndicator.className = "qs-pan-up"
  upIndicator.innerHTML = UP_ARROW_SVG

  const track = document.createElement("div")
  track.className = "qs-pan-track"

  const centerDot = document.createElement("div")
  centerDot.className = "qs-pan-center"

  const puck = document.createElement("div")
  puck.className = "qs-pan-puck"

  track.appendChild(centerDot)
  track.appendChild(puck)

  const downIndicator = document.createElement("div")
  downIndicator.className = "qs-pan-down"
  downIndicator.innerHTML = DOWN_ARROW_SVG

  zone.appendChild(upIndicator)
  zone.appendChild(track)
  zone.appendChild(downIndicator)

  shadowRoot.appendChild(backdrop)
  shadowRoot.appendChild(zone)

  const show = ({ originY, edge, ariaLabel }: PanOverlayShowOptions): void => {
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight || 800
    const minCenterY = PAN_ZONE_HALF_HEIGHT_PX
    const maxCenterY = Math.max(
      minCenterY,
      viewportHeight - PAN_ZONE_HALF_HEIGHT_PX
    )
    const clampedY = Math.max(minCenterY, Math.min(maxCenterY, originY))

    zone.setAttribute("aria-label", ariaLabel)
    zone.setAttribute("data-direction", "idle")
    zone.style.left = edge === "left" ? "16px" : "auto"
    zone.style.right = edge === "right" ? "16px" : "auto"
    zone.style.top = `${clampedY}px`
    puck.style.transform = "translate(-50%, -50%)"

    backdrop.classList.remove("qs-hidden")
    zone.classList.remove("qs-hidden")
  }

  const update = (sample: PanSample): void => {
    const directionName =
      sample.direction < 0 ? "up" : sample.direction > 0 ? "down" : "idle"
    zone.setAttribute("data-direction", directionName)

    const offsetPx = sample.direction * sample.intensity * PAN_PUCK_MAX_OFFSET_PX
    puck.style.transform = `translate(-50%, calc(-50% + ${offsetPx.toFixed(1)}px))`
  }

  const hide = (): void => {
    backdrop.classList.add("qs-hidden")
    zone.classList.add("qs-hidden")
    zone.setAttribute("data-direction", "idle")
    puck.style.transform = "translate(-50%, -50%)"
  }

  const destroy = (): void => {
    hide()
    backdrop.remove()
    zone.remove()
  }

  return {
    show,
    update,
    hide,
    destroy
  }
}
