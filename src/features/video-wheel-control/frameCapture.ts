/**
 * Video Wheel Control - Video Frame Clipboard Capture
 */

import { t } from "~core/i18n"
import type { VideoWheelControlConfig } from "~core/types"
import { showOsd } from "./osd"

/**
 * Captures a video frame to clipboard as PNG.
 */
export async function captureVideoFrame(
  video: HTMLVideoElement,
  config: VideoWheelControlConfig
): Promise<void> {
  try {
    const width = video.videoWidth || video.clientWidth
    const height = video.videoHeight || video.clientHeight
    if (!width || !height) return

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.drawImage(video, 0, 0, width, height)

    canvas.toBlob(async (blob) => {
      if (!blob) {
        showOsd(
          video,
          "screenshot",
          t("features.videoWheelControl.logic.captureFailed"),
          config,
          0
        )
        return
      }
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob })
        ])
        showOsd(
          video,
          "screenshot",
          t("features.videoWheelControl.logic.frameCopied"),
          config,
          1
        )
      } catch {
        showOsd(
          video,
          "screenshot",
          t("features.videoWheelControl.logic.clipboardDenied"),
          config,
          0
        )
      }
    }, "image/png")
  } catch {
    showOsd(
      video,
      "screenshot",
      t("features.videoWheelControl.logic.corsProtected"),
      config,
      0
    )
  }
}

/**
 * Finds the best active or largest visible video on the page and captures a PNG frame to clipboard.
 */
export async function captureBestActiveVideoFrame(
  config: VideoWheelControlConfig
): Promise<boolean> {
  const videos = Array.from(document.querySelectorAll("video")).filter((v) => {
    const rect = v.getBoundingClientRect()
    return (
      rect.width >= 100 &&
      rect.height >= 60 &&
      v.readyState >= 2 &&
      (v.videoWidth > 0 || rect.width > 0)
    )
  })

  if (videos.length === 0) {
    return false
  }

  const playing = videos.filter((v) => !v.paused && !v.ended)
  const pool = playing.length > 0 ? playing : videos
  pool.sort((a, b) => {
    const ra = a.getBoundingClientRect()
    const rb = b.getBoundingClientRect()
    return rb.width * rb.height - ra.width * ra.height
  })

  await captureVideoFrame(pool[0], config)
  return true
}
