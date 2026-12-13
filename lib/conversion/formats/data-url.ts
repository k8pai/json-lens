import { BASE64_SAMPLE, decodeBase64, encodeBase64 } from "../base64"
import type { FormatAdapter } from "../types"

export default {
  kind: "encoding",
  id: "data-url",
  label: "Data URL",
  extension: "txt",
  mimeType: "text/plain",
  description: "Base64 data URL with declared media type",
  sample: `data:application/json;base64,${BASE64_SAMPLE}`,
  notes: [
    "Only base64 data URLs are supported. The media type is a declaration, not proof of the payload's type. Decoded content is never executed or embedded."
  ],
  serializationOptions: [
    {
      id: "mediaType",
      label: "Declared media type",
      description:
        "Set the actual encoded content type, for example application/json, text/plain, or image/png.",
      defaultValue: "text/plain"
    }
  ],
  decode: (source) => decodeBase64(source, "data-url"),
  encode(bytes, options) {
    const mediaType = options.mediaType.trim()
    if (!/^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/.test(mediaType))
      throw new Error("Enter a valid media type, for example text/plain.")
    return `data:${mediaType};base64,${encodeBase64(bytes)}`
  }
} satisfies FormatAdapter
