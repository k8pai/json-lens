export const MAX_DECODED_BYTES = 1024 * 1024
export const MAX_ENCODED_BYTES = 2 * MAX_DECODED_BYTES
export const BASE64_SAMPLE = "eyJuYW1lIjoiSlNPTiBMZW5zIiwiZW5hYmxlZCI6dHJ1ZX0="
export type Base64Limits = { decoded: number; encoded: number }
const defaultLimits: Base64Limits = {
  decoded: MAX_DECODED_BYTES,
  encoded: MAX_ENCODED_BYTES
}
const mib = (size: number) => `${size / 1024 / 1024} MiB`

/** Encode bytes in chunks; spreading a whole document can overflow the JS stack. */
export function encodeBase64(
  bytes: Uint8Array,
  options: { url?: boolean; padding?: boolean; wrap?: boolean } = {},
  limits = defaultLimits,
  progress?: (fraction: number) => void
): string {
  if (bytes.byteLength > limits.decoded)
    throw new Error(`Decoded data exceeds the ${mib(limits.decoded)} limit.`)
  const parts: string[] = []
  // A multiple of three ensures only the final chunk can introduce padding.
  for (let offset = 0; offset < bytes.length; offset += 24576) {
    parts.push(
      btoa(String.fromCharCode(...bytes.subarray(offset, offset + 24576)))
    )
    progress?.(Math.min(1, (offset + 24576) / bytes.length))
  }
  let output = parts.join("")
  if (options.url) output = output.replace(/\+/g, "-").replace(/\//g, "_")
  if (options.padding === false) output = output.replace(/=+$/, "")
  if (options.wrap) output = output.replace(/(.{76})(?=.)/g, "$1\r\n")
  if (output.length > limits.encoded)
    throw new Error(`Encoded output exceeds the ${mib(limits.encoded)} limit.`)
  return output
}

/** Canonical validation rejects malformed padding, mixed alphabets and non-zero pad bits. */
export function decodeBase64(
  source: string,
  variant: "standard" | "url" | "data-url" = "standard",
  limits = defaultLimits,
  progress?: (fraction: number) => void
) {
  if (source.length > limits.encoded)
    throw new Error(`Encoded input exceeds the ${mib(limits.encoded)} limit.`)
  let encoded = source.replace(/^[\t\n\r ]+|[\t\n\r ]+$/g, "")
  let declaredMediaType: string | undefined
  const dataURL = /^data:/i.test(encoded)
  if (variant === "data-url" && !dataURL)
    throw new Error("Enter a data URL with a ;base64, payload.")
  if (dataURL) {
    const comma = encoded.indexOf(",")
    const header = encoded.slice(5, comma)
    if (comma < 0 || !/;base64$/i.test(header) || header.length > 1024)
      throw new Error(
        "Use a base64 data URL, for example data:text/plain;base64,SGVsbG8=."
      )
    declaredMediaType = header.slice(0, -7).split(";", 1)[0] || "text/plain"
    if (!/^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/.test(declaredMediaType))
      throw new Error("The data URL contains an invalid media type.")
    try {
      encoded = decodeURIComponent(encoded.slice(comma + 1))
    } catch {
      throw new Error("The data URL contains malformed percent encoding.")
    }
  }
  // Only transport whitespace is ignored; arbitrary Unicode characters remain invalid.
  encoded = encoded.replace(/[\t\n\r ]/g, "")
  const url = variant === "url" && !dataURL
  if (
    !(url ? /^[A-Za-z0-9_-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/).test(
      encoded
    ) ||
    encoded.length % 4 === 1 ||
    (encoded.includes("=") && encoded.length % 4 !== 0)
  )
    throw new Error(
      `Invalid ${url ? "Base64URL" : "Base64"} alphabet or padding.`
    )
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/")
  const bare = normalized.replace(/=+$/, "")
  const byteLength = Math.floor((bare.length * 3) / 4)
  if (byteLength > limits.decoded)
    throw new Error(`Decoded data exceeds the ${mib(limits.decoded)} limit.`)
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
  const tail = alphabet.indexOf(bare.at(-1) ?? "A")
  if (
    (bare.length % 4 === 2 && (tail & 15) !== 0) ||
    (bare.length % 4 === 3 && (tail & 3) !== 0)
  )
    throw new Error("Invalid Base64: padding bits must be zero.")
  const bytes = new Uint8Array(byteLength)
  let target = 0
  for (let offset = 0; offset < normalized.length; offset += 32768) {
    let binary: string
    try {
      binary = atob(normalized.slice(offset, offset + 32768))
    } catch {
      throw new Error("Invalid Base64 payload.")
    }
    for (let index = 0; index < binary.length; index++)
      bytes[target++] = binary.charCodeAt(index)
    progress?.(Math.min(1, (offset + 32768) / normalized.length))
  }
  return {
    bytes,
    declaredMediaType
  }
}

export function decodeUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes
    )
  } catch {
    throw new Error(
      "Decoded bytes are not valid UTF-8 text. Download the decoded file instead."
    )
  }
}

export const paddingOption = {
  id: "padding",
  label: "Padding",
  description: "Include or omit trailing = padding.",
  defaultValue: "include",
  choices: [
    { value: "include", label: "Include padding" },
    { value: "omit", label: "Omit padding" }
  ]
}

export function transportOptions(
  options: Readonly<Record<string, string>>,
  url = false
) {
  if (!["include", "omit"].includes(options.padding))
    throw new Error("Choose include or omit for padding.")
  if (!url && !["none", "76"].includes(options.lineWrap))
    throw new Error("Choose no wrapping or 76-character wrapping.")
  return {
    url,
    padding: options.padding === "include",
    wrap: !url && options.lineWrap === "76"
  }
}
