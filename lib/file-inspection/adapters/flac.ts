import { signatureAdapter } from "../helpers"
export default signatureAdapter(
  {
    id: "flac",
    label: "FLAC",
    mimeType: "audio/flac",
    extension: "flac",
    preview: "audio"
  },
  ["fLaC"]
)
