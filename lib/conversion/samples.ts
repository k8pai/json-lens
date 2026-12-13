import type { FormatAdapter } from "./types"

/** An encoded sample must contain the explicitly selected destination syntax. */
export function getConversionSample(
  from: FormatAdapter,
  to: FormatAdapter
): string {
  if (to.kind !== "encoding" && to.kind !== "text") {
    if (from.kind === "text") return to.sample
    if (from.kind === "encoding")
      return from.encode(
        new TextEncoder().encode(to.sample),
        Object.fromEntries(
          (from.serializationOptions ?? []).map((option) => [
            option.id,
            option.defaultValue
          ])
        )
      )
  }
  return from.sample
}
