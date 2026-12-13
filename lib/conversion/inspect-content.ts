import { decodeUtf8 } from "./base64"
import { fileInspectionFactory } from "../file-inspection/factory"
import type { ContentInspection, FormatAdapter } from "./types"

/** Signature matches identify headers only, never prove a file is valid or safe. */
export function inspectContent(
  bytes: Uint8Array,
  formats: readonly FormatAdapter[],
  declaredMediaType?: string
): ContentInspection {
  const signature = fileInspectionFactory.inspect(bytes)
  let text: string | undefined
  try {
    text = decodeUtf8(bytes)
  } catch {
    /* Binary/other text encodings stay unclassified. */
  }
  const utf8 = text !== undefined
  const candidates: string[] = []
  const isText =
    !signature &&
    text !== undefined &&
    !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)
  if (isText && text !== undefined) {
    for (const format of formats) {
      if (format.kind === "encoding" || format.kind === "text") continue
      try {
        const value = format.parse(text)
        // YAML scalar acceptance alone is not useful evidence for a text format.
        if (
          format.id === "yaml" &&
          (value === null || typeof value !== "object")
        )
          continue
        if (format.id === "toml" && !/[=\[]/.test(text)) continue
        candidates.push(format.label)
      } catch {
        /* Failed parsers are not candidates. */
      }
    }
  }
  return {
    byteLength: bytes.byteLength,
    declaredMediaType,
    signature,
    utf8,
    text: isText,
    candidates
  }
}
