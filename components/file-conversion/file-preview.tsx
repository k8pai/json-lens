"use client"
import { useEffect, useState } from "react"
import { EyeIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FileConversionResult } from "@/lib/file-conversion/types"
import { previewFactory } from "./previews/renderers"

export function FilePreview({ result }: { result: FileConversionResult }) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState("")
  const [failed, setFailed] = useState(false)
  const [metadata, setMetadata] = useState("")
  const match = result.inspection.signature
  const kind =
    match?.preview && match.preview !== "download"
      ? match.preview
      : result.inspection.text
        ? "text"
        : "hex"
  const Renderer =
    previewFactory.renderers[kind] ?? previewFactory.renderers.hex
  // The URL remains valid for the entire preview, including seeking and browser save actions.
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url]
  )
  function toggle() {
    if (open) {
      setOpen(false)
      setUrl("")
      return
    }
    setFailed(false)
    setMetadata("")
    if (["image", "pdf", "audio", "video"].includes(kind))
      setUrl(
        URL.createObjectURL(
          new Blob([new Uint8Array(result.bytes)], { type: match?.mimeType })
        )
      )
    setOpen(true)
  }
  return (
    <div className="space-y-3">
      <Button variant="outline" onClick={toggle}>
        {open ? <XIcon /> : <EyeIcon />}
        {open ? "Close preview" : "Preview file"}
      </Button>
      {open && (
        <div className="space-y-3 rounded-lg border bg-background p-3">
          {failed ? (
            <p role="status" className="text-sm text-muted-foreground">
              Preview unavailable. The file may be damaged or its codec
              unsupported by this browser. You can still download the original
              bytes.
            </p>
          ) : (
            <Renderer
              url={url}
              result={result}
              onError={() => setFailed(true)}
              onMetadata={setMetadata}
            />
          )}
          {metadata && (
            <p className="text-xs text-muted-foreground">{metadata}</p>
          )}
          {match && (
            <p className="text-xs text-muted-foreground">
              Preview is a browser rendering attempt, not file integrity or
              safety validation. No autoplay.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
