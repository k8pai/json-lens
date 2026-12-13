import { matches } from "../helpers"
import type { FileInspector } from "../types"
export default {
  id: "wav",
  inspect: (bytes) =>
    matches(bytes, "RIFF") && matches(bytes, "WAVE", 8)
      ? {
          id: "wav",
          label: "WAV",
          mimeType: "audio/wav",
          extension: "wav",
          preview: "audio"
        }
      : undefined
} satisfies FileInspector
