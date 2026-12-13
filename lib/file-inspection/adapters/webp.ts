import { matches } from "../helpers"
import type { FileInspector } from "../types"
export default {
  id: "webp",
  inspect: (bytes) =>
    matches(bytes, "RIFF") && matches(bytes, "WEBP", 8)
      ? {
          id: "webp",
          label: "WebP",
          mimeType: "image/webp",
          extension: "webp",
          preview: "image"
        }
      : undefined
} satisfies FileInspector
