import { isRecord, parseJson, type JsonValue } from "./json-lens"

export const OPERATION_SOURCE_LIMITS = {
  bytes: 1024 * 1024,
  nodes: 10_000,
  depth: 64,
} as const

export type OperationSource =
  { ok: true; value: JsonValue } | { ok: false; error: string }

/** Parse only for the current operation; processed table status never retains a payload. */
export function readOperationSource(input: string): OperationSource {
  if (
    input.length > OPERATION_SOURCE_LIMITS.bytes ||
    new TextEncoder().encode(input).byteLength > OPERATION_SOURCE_LIMITS.bytes
  ) {
    return {
      ok: false,
      error:
        "Generation supports JSON up to 1 MiB. Narrow the source before generating artifacts.",
    }
  }
  const parsed = parseJson(input)
  if (parsed.error) return { ok: false, error: parsed.error }

  // Check iteratively before calling recursive generators, including in workers.
  const pending: Array<{ value: unknown; depth: number }> = [
    { value: parsed.value, depth: 0 },
  ]
  let nodes = 0
  while (pending.length) {
    const current = pending.pop()!
    nodes += 1
    if (
      nodes > OPERATION_SOURCE_LIMITS.nodes ||
      pending.length + nodes > OPERATION_SOURCE_LIMITS.nodes
    ) {
      return {
        ok: false,
        error:
          "Generation supports up to 10,000 JSON values. Narrow the source before generating artifacts.",
      }
    }
    if (current.depth > OPERATION_SOURCE_LIMITS.depth) {
      return {
        ok: false,
        error:
          "Generation supports nesting up to 64 levels. Narrow the source before generating artifacts.",
      }
    }
    const children = Array.isArray(current.value)
      ? current.value
      : isRecord(current.value)
        ? Object.values(current.value)
        : []
    for (const value of children)
      pending.push({ value, depth: current.depth + 1 })
  }
  return { ok: true, value: parsed.value as JsonValue }
}
