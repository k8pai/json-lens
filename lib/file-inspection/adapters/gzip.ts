import { signatureAdapter } from "../helpers"
export default signatureAdapter(
  {
    id: "gzip",
    label: "GZIP",
    mimeType: "application/gzip",
    extension: "gz",
    preview: "download"
  },
  [[31, 139, 8]]
)
