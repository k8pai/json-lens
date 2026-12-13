import { matches } from "../helpers"
import type { FileInspector } from "../types"
export default {
  id: "ogg",
  inspect(bytes) {
    if (!matches(bytes, [79, 103, 103, 83, 0]) || bytes.length < 27) return
    const packet = 27 + bytes[26]
    if (
      matches(bytes, "OpusHead", packet) ||
      matches(bytes, [1, 118, 111, 114, 98, 105, 115], packet)
    )
      return {
        id: "ogg",
        label: "Ogg audio",
        mimeType: "audio/ogg",
        extension: "ogg",
        preview: "audio"
      }
    if (matches(bytes, [128, 116, 104, 101, 111, 114, 97], packet))
      return {
        id: "ogg",
        label: "Ogg Theora",
        mimeType: "video/ogg",
        extension: "ogv",
        preview: "video"
      }
    return {
      id: "ogg",
      label: "Ogg container",
      mimeType: "application/ogg",
      extension: "ogg",
      preview: "download"
    }
  }
} satisfies FileInspector
