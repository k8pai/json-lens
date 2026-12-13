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
  id: "base64",
  label: "Base64",
  extension: "b64",
  mimeType: "text/plain",
  description: "Standard Base64 byte encoding",
  sample: BASE64_SAMPLE,
  notes: [
    "Base64 encodes bytes; it does not identify a file type and is not encryption. Format-to-Base64 preserves the original UTF-8 source, including formatting. Decoding accepts padded/unpadded input and ASCII transport whitespace."
  ],
  serializationOptions: [
    paddingOption,
    {
      id: "lineWrap",
      label: "Line wrapping",
      description:
        "MIME-style wrapping uses 76-character lines with CRLF separators.",
      defaultValue: "none",
      choices: [
        { value: "none", label: "No wrapping" },
        { value: "76", label: "76 characters (MIME style)" }
      ]
    }
  ],
  decode: (source) => decodeBase64(source),
  encode: (bytes, options) => encodeBase64(bytes, transportOptions(options))
} satisfies FormatAdapter
