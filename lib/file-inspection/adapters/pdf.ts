import { signatureAdapter } from "../helpers"
export default signatureAdapter(
  {
    id: "pdf",
    label: "PDF",
    mimeType: "application/pdf",
    extension: "pdf",
    preview: "pdf"
  },
  ["%PDF-"]
)
