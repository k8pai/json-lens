import { signatureAdapter } from "../helpers"
export default signatureAdapter(
  {
    id: "zip",
    label: "ZIP container",
    mimeType: "application/zip",
    extension: "zip",
    preview: "download"
  },
  [
    [80, 75, 3, 4],
    [80, 75, 5, 6],
    [80, 75, 7, 8]
  ]
)
