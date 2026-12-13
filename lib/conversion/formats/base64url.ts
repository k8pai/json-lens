import {
  BASE64_SAMPLE,
  decodeBase64,
  encodeBase64,
  paddingOption,
  transportOptions
} from "../base64"
import type { FormatAdapter } from "../types"

export default {
  kind: "encoding",
  id: "base64url",
  label: "Base64URL",
  extension: "b64url",
  mimeType: "text/plain",
  description: "URL-safe Base64 using - and _",
  sample: BASE64_SAMPLE.replace(/=+$/, ""),
  notes: [
    "Base64URL uses - and _ instead of + and /. Padding is omitted by default. This is byte encoding, not encryption or JWT verification."
  ],
  serializationOptions: [{ ...paddingOption, defaultValue: "omit" }],
  decode: (source) => decodeBase64(source, "url"),
  encode: (bytes, options) =>
    encodeBase64(bytes, transportOptions(options, true))
} satisfies FormatAdapter
