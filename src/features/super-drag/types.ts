/**
 * Super Drag - Shared Internal & Exported Types
 */

export type DragDirection = "up" | "down" | "left" | "right"

export type DragTargetType = "text" | "link" | "image"

export type BadgeTheme = "indigo" | "emerald" | "amber" | "sky" | "violet"

export interface DragSession {
  startX: number
  startY: number
  type: DragTargetType
  payload: string
  extraText?: string
  resolvedUrl?: string
  hadDragOver?: boolean
}
