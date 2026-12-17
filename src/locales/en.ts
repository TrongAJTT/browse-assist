import { mergeLocaleDicts } from "./mergeDicts"
import { enRuntime, type RuntimeTranslationDict } from "./runtime/en"
import { enUi, type UiTranslationDict } from "./ui/en"

type DeepMerge<A, B> = {
  [K in keyof A | keyof B]: K extends keyof A
    ? K extends keyof B
      ? A[K] extends string
        ? string
        : B[K] extends string
          ? string
          : DeepMerge<A[K], B[K]>
      : A[K]
    : K extends keyof B
      ? B[K]
      : never
}

export type TranslationDict = DeepMerge<RuntimeTranslationDict, UiTranslationDict>

export const en = mergeLocaleDicts(
  enRuntime,
  enUi
) as unknown as TranslationDict

export { enRuntime, type RuntimeTranslationDict } from "./runtime/en"
export { enUi, type UiTranslationDict } from "./ui/en"
