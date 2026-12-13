import type { ReactNode } from "react"
import { ConversionDrafts } from "@/components/conversion/conversion-drafts"
import { FileTransferProvider } from "@/components/file-conversion/file-transfer"

export default function ConversionLayout({
  children
}: {
  children: ReactNode
}) {
  return (
    <ConversionDrafts>
      <FileTransferProvider>{children}</FileTransferProvider>
    </ConversionDrafts>
  )
}
