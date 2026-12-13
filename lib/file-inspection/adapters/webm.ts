import { matches } from "../helpers"
import type { FileInspector } from "../types"
export default {
  id: "webm",
  inspect(bytes) {
    if (!matches(bytes, [26, 69, 223, 163])) return
    for (let offset = 4; offset < Math.min(bytes.length - 6, 4096); offset++) {
      if (matches(bytes, [66, 130, 132, 119, 101, 98, 109], offset))
        return {
          id: "webm",
          label: "WebM container",
          mimeType: "video/webm",
          extension: "webm",
          preview: "video"
        }
    }
  }
} satisfies FileInspector
