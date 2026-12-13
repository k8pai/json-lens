import type { Metadata } from "next"
import { PdfWorkspace } from "@/components/documents/pdf-workspace"

export const metadata: Metadata = {
  title: "PDF Viewer | JSON Lens",
  description: "Open a base64 PDF or a local PDF file in your browser.",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
}

export default function PdfPage() {
  return <PdfWorkspace />
}
