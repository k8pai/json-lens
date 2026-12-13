"use client"
import { useMemo, useState } from "react"
import { PlayIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { BASE64_SAMPLE } from "@/lib/conversion/base64"
import {
  FILE_LIMITS,
  type EncodingVariant,
  type FileConversionRequest
} from "@/lib/file-conversion/types"
import { useFileConversion } from "@/hooks/use-file-conversion"
import { FileToolShell } from "./file-tool-shell"
import { FilePicker } from "./file-picker"
import { VariantSelect } from "./encoding-options"
import { JobStatus } from "./job-status"
import { FileResult } from "./file-result"
import { useConversionDrafts } from "@/components/conversion/conversion-drafts"
import { getFormat } from "@/lib/conversion/registry"

export function FileDecoder({ legacySource }: { legacySource?: string }) {
  const { drafts } = useConversionDrafts()
  const [source, setSource] = useState(() => {
    const format = legacySource ? getFormat(legacySource) : undefined
    return format?.kind === "encoding" ? (drafts[format.id] ?? "") : ""
  })
  const [file, setFile] = useState<File | null>(null)
  const [variant, setVariant] = useState<EncodingVariant | "auto">("auto")
  const [pasteError, setPasteError] = useState("")
  const tooLarge = !!file && file.size > FILE_LIMITS.encoded
  const request = useMemo<FileConversionRequest | null>(
    () =>
      !tooLarge && (file || source.trim())
        ? { mode: "decode", source: file ?? source, variant }
        : null,
    [file, source, variant, tooLarge]
  )
  const job = useFileConversion(request)
  return (
    <FileToolShell mode="decode">
      <FilePicker
        file={file}
        onChange={(next) => {
          setFile(next)
          setSource("")
          setPasteError("")
        }}
        label="Choose encoded file"
        accept=".b64,.base64,.b64url,.txt,text/plain"
        maxBytes={FILE_LIMITS.encoded}
      />
      <div className="space-y-2">
        <label htmlFor="file-base64-input" className="text-xs font-medium">
          Or paste Base64 / Base64URL / a base64 data URL
        </label>
        <Textarea
          id="file-base64-input"
          aria-label="Base64 file input"
          value={source}
          disabled={!!file}
          wrap="off"
          className="h-48 field-sizing-fixed resize-none overflow-auto font-mono text-xs"
          onChange={(event) => {
            if (event.target.value.length > FILE_LIMITS.encoded) {
              setPasteError("Encoded input exceeds 36 MiB.")
              job.clear()
              setSource("")
            } else {
              setPasteError("")
              setSource(event.target.value)
            }
          }}
        />
        <p className="text-xs text-muted-foreground">
          Large payloads work better as uploaded encoded files. Decoded files
          are limited to 25 MiB.
        </p>
      </div>
      <VariantSelect value={variant} onChange={setVariant} auto />
      <div className="flex flex-wrap gap-2">
        <Button onClick={job.run} disabled={!request || job.pending}>
          <PlayIcon />
          Decode file
        </Button>
        {job.pending && (
          <Button variant="outline" onClick={job.cancel}>
            <XIcon />
            Cancel
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => {
            setFile(null)
            setSource(BASE64_SAMPLE)
            setPasteError("")
          }}
        >
          Sample
        </Button>
        <Button
          variant="ghost"
          disabled={!file && !source && !pasteError}
          onClick={() => {
            setFile(null)
            setSource("")
            setPasteError("")
            job.clear()
          }}
        >
          Clear
        </Button>
      </div>
      <JobStatus
        pending={job.pending}
        progress={job.progress}
        label={job.label}
        error={
          pasteError || (tooLarge ? "Encoded input exceeds 36 MiB." : job.error)
        }
      />
      {job.result && <FileResult result={job.result} />}
    </FileToolShell>
  )
}
