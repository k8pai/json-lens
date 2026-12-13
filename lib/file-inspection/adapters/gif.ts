import { signatureAdapter } from "../helpers"
export default signatureAdapter(
  {
    id: "gif",
    label: "GIF",
    mimeType: "image/gif",
    extension: "gif",
    preview: "image"
  },
  ["GIF87a", "GIF89a"]
)
