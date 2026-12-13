import type { FileInspector, FileTypeMatch } from "./types"

export function matches(
  bytes: Uint8Array,
  pattern: readonly number[] | string,
  offset = 0
) {
  const values =
    typeof pattern === "string"
      ? Array.from(pattern, (c) => c.charCodeAt(0))
      : pattern
  return (
    offset >= 0 &&
    bytes.length >= offset + values.length &&
    values.every((value, i) => bytes[offset + i] === value)
  )
}
export function signatureAdapter(
  match: FileTypeMatch,
  patterns: readonly (readonly number[] | string)[]
): FileInspector {
  return {
    id: match.id,
    inspect: (bytes) =>
      patterns.some((pattern) => matches(bytes, pattern)) ? match : undefined
  }
}
