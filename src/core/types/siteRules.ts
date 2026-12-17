import type { FeatureKey } from "./common"

/**
 * Scope of a per-site exclusion rule:
 * - `"all"`: disables all content-script features on matching URLs
 * - `FeatureKey[]`: disables only the listed features on matching URLs
 */
export type SiteRuleScope = "all" | FeatureKey[]

export interface SiteRule {
  id: string
  /** Domain (e.g. "figma.com") or wildcard URL pattern (e.g. "docs.google.com/spreadsheets/*") */
  pattern: string
  enabled: boolean
  scope: SiteRuleScope
}

export const DEFAULT_SITE_RULES: SiteRule[] = []
