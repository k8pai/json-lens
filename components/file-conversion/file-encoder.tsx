"use client"
import { useMemo, useState } from "react"
import { PlayIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  FILE_LIMITS,
  type EncodingVariant,
  type FileConversionRequest
} from "@/lib/file-conversion/types"
import { useFileConversion } from "@/hooks/use-file-conversion"
import { FileToolShell } from "./file-tool-shell"
import { FilePicker } from "./file-picker"
import { EncodingOptions } from "./encoding-options"
import { JobStatus } from "./job-status"
import { FileResult } from "./file-result"
import { useFileTransfer } from "./file-transfer"
import { useConversionDrafts } from "@/components/conversion/conversion-drafts"
import { getFormat } from "@/lib/conversion/registry"

export function FileEncoder({
  legacySource,
  initialVariant
}: {
  legacySource?: string
  initialVariant?: string
}) {
  const transfer = useFileTransfer()
  const { drafts } = useConversionDrafts()
  const [file, setSelectedFile] = useState<File | null>(() => {
    const format = legacySource ? getFormat(legacySource) : undefined
    return format && drafts[format.id] !== undefined
      ? new File([drafts[format.id]], `converted.${format.extension}`, {
          type: format.mimeType
        })
      : transfer.file
  })
  function setFile(next: File | null) {
    setSelectedFile(next)
    transfer.setFile(next)
  }
  const [variant, setVariant] = useState<EncodingVariant>(
    initialVariant === "base64url" || initialVariant === "data-url"
      ? initialVariant
      : "base64"
  )
  const [padding, setPadding] = useState(initialVariant !== "base64url")
  const [wrap, setWrap] = useState(false)
  const [mediaType, setMediaType] = useState("")
  const tooLarge = !!file && file.size > FILE_LIMITS.decoded
  const request = useMemo<FileConversionRequest | null>(
    () =>
      file && !tooLarge
        ? { mode: "encode", file, variant, padding, wrap, mediaType }
        : null,
    [file, tooLarge, variant, padding, wrap, mediaType]
  )
  const job = useFileConversion(request)
  return (
    <FileToolShell mode="encode">
      <FilePicker
        file={file}
        onChange={setFile}
        label="Choose any file"
        maxBytes={FILE_LIMITS.decoded}
      />
      <EncodingOptions
        variant={variant}
        onVariant={(next) => {
          setVariant(next)
          setPadding(next !== "base64url")
        }}
        padding={padding}
        onPadding={setPadding}
        wrap={wrap}
        onWrap={setWrap}
        mediaType={mediaType}
        onMediaType={setMediaType}
      />
      <div className="flex gap-2">
        <Button onClick={job.run} disabled={!request || job.pending}>
          <PlayIcon />
          Encode file
        </Button>
        {job.pending && (
          <Button variant="outline" onClick={job.cancel}>
            <XIcon />
            Cancel
          </Button>
        )}
      </div>
      <JobStatus
        pending={job.pending}
        progress={job.progress}
        label={job.label}
        error={tooLarge ? "Choose a file no larger than 25 MiB." : job.error}
      />
      {job.result && <FileResult result={job.result} />}
    </FileToolShell>
  )
}
