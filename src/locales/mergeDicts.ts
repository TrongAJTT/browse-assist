/**
 * Deeply merges a runtime translation dictionary and a UI translation dictionary
 * into a single combined lookup object without mutating either input.
 */
export function mergeLocaleDicts<
  A extends Record<string, unknown>,
  B extends Record<string, unknown>
>(runtimeDict: A, uiDict: B): A & B {
  const result: Record<string, unknown> = { ...runtimeDict }
  for (const [key, value] of Object.entries(uiDict)) {
    const existing = result[key]
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      existing &&
      typeof existing === "object" &&
      !Array.isArray(existing)
    ) {
      result[key] = mergeLocaleDicts(
        existing as Record<string, unknown>,
        value as Record<string, unknown>
      )
    } else {
      result[key] = value
    }
  }
  return result as A & B
}
