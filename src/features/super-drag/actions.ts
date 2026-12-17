/**
 * Super Drag - Action Execution
 */

import { t } from "~core/i18n"
import {
  cleanUrl,
  copyToClipboard,
  showCopiedFeedback
} from "~core/linkUtils"
import { MESSAGE_TYPES, sendToBackground } from "~core/messaging"
import type { SuperDragAction } from "~core/types"
import type { DragSession } from "./types"

export async function executeSuperDragAction(
  session: DragSession,
  action: SuperDragAction
): Promise<void> {
  if (action === "copy_link_text") {
    const textToCopy = session.extraText || session.payload
    const success = await copyToClipboard(textToCopy)
    if (success) {
      showCopiedFeedback(t("content.copied.linkText"), textToCopy)
    }
    return
  }

  if (action === "copy_markdown") {
    const cleaned = cleanUrl(session.payload)
    const title = (session.extraText || cleaned).replace(/\[|\]/g, "")
    const markdown = `[${title}](${cleaned})`
    const success = await copyToClipboard(markdown)
    if (success) {
      showCopiedFeedback(t("content.copied.markdown"), markdown)
    }
    return
  }

  if (action === "copy_to_clipboard") {
    const payload =
      session.type === "text" ? session.payload : cleanUrl(session.payload)
    const success = await copyToClipboard(payload)
    if (success) {
      const label =
        session.type === "text"
          ? t("content.copied.text")
          : session.type === "image"
            ? t("content.copied.imageLink")
            : t("content.copied.linkUrl")
      showCopiedFeedback(label, payload)
    }
    return
  }

  if (action !== "none") {
    sendToBackground(MESSAGE_TYPES.SUPER_DRAG_EXECUTE_ACTION, {
      action,
      targetType: session.type,
      payload: session.payload
    }).catch(() => {})
  }
}
