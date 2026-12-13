import { decodeBase64, decodeUtf8, encodeBase64 } from "../conversion/base64"
import { inspectContent } from "../conversion/inspect-content"
import { formats } from "../conversion/registry"
import {
  FILE_LIMITS,
  PREVIEW_CHARACTERS,
  type EncodingVariant,
  type FileConversionRequest,
  type FileConversionResult
} from "./types"

export function safeFileName(value: string) {
  return (
    value
      .replace(/[\\/\x00-\x1f\x7f]/g, "_")
      .replace(/^\.+/, "")
      .trim()
      .slice(0, 180) || "decoded.bin"
  )
}

/** Byte conversion and inspection are independent of React, route selection and previews. */
export async function processFileConversion(
  request: FileConversionRequest,
  progress: (value: number, label: string) => void = () => {}
): Promise<FileConversionResult> {
  let bytes: Uint8Array
  let variant: EncodingVariant
  let declaredMediaType: string | undefined
  let fileName: string
  let encoded: string | undefined
  progress(0.02, "Reading input")
  if (request.mode === "encode") {
    if (request.file.size > FILE_LIMITS.decoded)
      throw new Error("Choose a file no larger than 25 MiB.")
    bytes = new Uint8Array(await request.file.arrayBuffer())
    fileName = safeFileName(request.file.name)
    variant = request.variant
    progress(0.1, "Encoding bytes")
    const payload = encodeBase64(
      bytes,
      {
        url: variant === "base64url",
        padding: variant === "data-url" || request.padding,
        wrap: variant === "base64" && request.wrap
      },
      FILE_LIMITS,
      (value) => progress(0.1 + value * 0.7, "Encoding bytes")
    )
    if (variant === "data-url") {
      // Declared types can be edited; only actual header evidence selects a preview.
      const detected = inspectContent(
        bytes.subarray(0, Math.min(bytes.length, 65536)),
        []
      ).signature
      declaredMediaType =
        request.mediaType.trim() ||
        detected?.mimeType ||
        request.file.type.split(";", 1)[0] ||
        "application/octet-stream"
      if (!/^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/.test(declaredMediaType))
        throw new Error("Enter a valid media type, for example audio/mpeg.")
      encoded = `data:${declaredMediaType};base64,${payload}`
    } else encoded = payload
    if (encoded.length > FILE_LIMITS.encoded)
      throw new Error("Encoded output exceeds 36 MiB.")
  } else {
    if (
      typeof request.source !== "string" &&
      request.source.size > FILE_LIMITS.encoded
    )
      throw new Error("Encoded input exceeds 36 MiB.")
    const source =
      typeof request.source === "string"
        ? request.source
        : decodeUtf8(new Uint8Array(await request.source.arrayBuffer()))
    const trimmed = source.replace(/^[\t\r\n ]+/, "")
    variant =
      request.variant === "auto"
        ? /^data:/i.test(trimmed)
          ? "data-url"
          : /[-_]/.test(trimmed)
            ? "base64url"
            : "base64"
        : request.variant
    progress(0.1, "Decoding bytes")
    const decoded = decodeBase64(
      source,
      variant === "base64url"
        ? "url"
        : variant === "data-url"
          ? "data-url"
          : "standard",
      FILE_LIMITS,
      (value) => progress(0.1 + value * 0.7, "Decoding bytes")
    )
    bytes = decoded.bytes
    declaredMediaType = decoded.declaredMediaType
    fileName =
      typeof request.source === "string"
        ? ""
        : safeFileName(
            request.source.name.replace(/\.(b64|base64|b64url|txt)$/i, "")
          )
  }
  progress(0.85, "Inspecting content")
  // Large file inspection validates UTF-8 incrementally without building a full text copy.
  const inspection = inspectContent(
    bytes.subarray(0, Math.min(bytes.length, 1024 * 1024)),
    bytes.length <= 1024 * 1024 ? formats : [],
    declaredMediaType
  )
  inspection.byteLength = bytes.length
  let textPreview: string | undefined
  if (!inspection.signature) {
    const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
    let isText = true
    let preview = ""
    try {
      for (let offset = 0; offset < bytes.length; offset += 65536) {
        const text = decoder.decode(bytes.subarray(offset, offset + 65536), {
          stream: offset + 65536 < bytes.length
        })
        if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) isText = false
        if (preview.length < PREVIEW_CHARACTERS)
          preview += text.slice(0, PREVIEW_CHARACTERS - preview.length)
      }
      inspection.utf8 = true
      inspection.text = isText
      if (isText) textPreview = preview
    } catch {
      inspection.utf8 = false
      inspection.text = false
      inspection.candidates = []
    }
  }
  const extension =
    inspection.signature?.extension ?? (inspection.text ? "txt" : "bin")
  fileName ||= `decoded.${extension}`
  if (!fileName.includes(".")) fileName += `.${extension}`
  progress(1, "Complete")
  return {
    mode: request.mode,
    bytes,
    fileName: safeFileName(fileName),
    encoded,
    variant,
    inspection,
    textPreview,
    truncated:
      !!textPreview &&
      bytes.length > new TextEncoder().encode(textPreview).byteLength
  }
}
