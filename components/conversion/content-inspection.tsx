"use client"

import { DownloadIcon, ScanSearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { DecodedContent } from "@/lib/conversion/types"

export function ContentInspectionPanel({
  decoded
}: {
  decoded: DecodedContent
}) {
  const { inspection, bytes } = decoded
  function download() {
    // Download only: never navigate to or execute decoded HTML/SVG/scripts.
    const url = URL.createObjectURL(
      new Blob([new Uint8Array(bytes)], { type: "application/octet-stream" })
    )
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `decoded.${inspection.signature?.extension ?? (inspection.text ? "txt" : "bin")}`
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <aside
      aria-label="Decoded content inspection"
      className="mx-4 mt-3 space-y-2 rounded-md border bg-muted/20 p-3 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-medium">
          <ScanSearchIcon className="size-4" /> Decoded content ·{" "}
          {inspection.byteLength.toLocaleString()} bytes
        </h2>
        <Button variant="outline" size="sm" onClick={download}>
          <DownloadIcon /> Download decoded file
        </Button>
      </div>
      {inspection.declaredMediaType && (
        <p>
          Declared type:{" "}
          <span className="font-mono">{inspection.declaredMediaType}</span> ·
          supplied by the data URL, not verified.
        </p>
      )}
      {inspection.signature ? (
        <p>
          Signature match: <strong>{inspection.signature.label}</strong> (
          {inspection.signature.mimeType}). Header match only; file integrity
          and safety are not verified.
        </p>
      ) : inspection.text ? (
        <p>
          UTF-8 text.{" "}
          {inspection.candidates.length
            ? `Possible formats: ${inspection.candidates.join(", ")}. Parser matches can overlap; choose the intended output format.`
            : "No structured-format match. This may be plain text or other UTF-8-compatible data."}
        </p>
      ) : (
        <p>
          Unknown binary data or an unsupported text encoding. Its type cannot
          be determined reliably.
        </p>
      )}
      <p className="text-muted-foreground">
        Base64 is encoding, not encryption. Content is inspected locally and
        never executed. Choosing a format validates the decoded text with the
        selected format parser.
      </p>
    </aside>
  )
}
