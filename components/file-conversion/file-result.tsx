"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ClipboardIcon, DownloadIcon, ArrowLeftRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { copyText } from "@/lib/json-lens"
import { notify } from "@/lib/notifications"
import {
  PREVIEW_CHARACTERS,
  type FileConversionResult
} from "@/lib/file-conversion/types"
import { safeFileName } from "@/lib/file-conversion/operations"
import { downloadFileContent } from "@/lib/file-conversion/download"
import { FilePreview } from "./file-preview"
import { useFileTransfer } from "./file-transfer"

export function FileResult({ result }: { result: FileConversionResult }) {
  const [name, setName] = useState(result.fileName)
  const { setFile } = useFileTransfer()
  const router = useRouter()
  const { inspection } = result
  return (
    <section
      aria-label="File conversion result"
      className="space-y-4 rounded-lg border p-4"
    >
      <div className="space-y-2">
        <h2 className="text-sm font-semibold">
          {result.mode === "encode" ? "Encoded file" : "Decoded file"} ·{" "}
          {result.bytes.length.toLocaleString()} bytes
        </h2>
        {inspection.declaredMediaType && (
          <p className="text-xs">
            Declared type: <code>{inspection.declaredMediaType}</code> ·
            metadata only
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {inspection.signature
            ? `Signature match: ${inspection.signature.label} (${inspection.signature.mimeType}). Headers only; integrity and safety are not verified.`
            : inspection.text
              ? `UTF-8 text${inspection.candidates.length ? ` · Possible formats: ${inspection.candidates.join(", ")}` : ""}. Parser matches may overlap.`
              : "Unknown binary data or unsupported text encoding. No reliable type match."}
        </p>
        <p className="text-xs text-muted-foreground">
          {result.variant} transport · Original bytes preserved. Base64 is not
          encryption.
        </p>
      </div>
      {result.mode === "decode" && (
        <>
          <label className="tool-field max-w-md text-xs">
            Download filename
            <Input
              aria-label="Decoded filename"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() =>
                downloadFileContent(
                  new Uint8Array(result.bytes),
                  safeFileName(name)
                )
              }
            >
              <DownloadIcon />
              Download file
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setFile(
                  new File([new Uint8Array(result.bytes)], safeFileName(name), {
                    type:
                      inspection.signature?.mimeType ??
                      "application/octet-stream"
                  })
                )
                router.push("/convert/file-to-base64")
              }}
            >
              <ArrowLeftRightIcon />
              Re-encode file
            </Button>
          </div>
        </>
      )}
      {result.encoded !== undefined && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={async () => {
                try {
                  await copyText(result.encoded!)
                  notify("Full encoded output copied.", { tone: "success" })
                } catch {
                  notify("Unable to copy this output. Download it instead.", {
                    tone: "error"
                  })
                }
              }}
            >
              <ClipboardIcon />
              Copy full output
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                downloadFileContent(
                  result.encoded!,
                  `${result.fileName}.${result.variant === "base64" ? "b64" : result.variant === "base64url" ? "b64url" : "txt"}`,
                  "text/plain"
                )
              }
            >
              <DownloadIcon />
              Download encoded file
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {result.encoded.length > PREVIEW_CHARACTERS
              ? `Preview: first ${PREVIEW_CHARACTERS.toLocaleString()} of ${result.encoded.length.toLocaleString()} characters. Copy and download include everything.`
              : `${result.encoded.length.toLocaleString()} encoded characters`}
          </p>
          <Textarea
            aria-label="Encoded file output"
            readOnly
            value={result.encoded.slice(0, PREVIEW_CHARACTERS)}
            wrap="off"
            className="h-48 field-sizing-fixed resize-none overflow-auto font-mono text-xs"
          />
        </div>
      )}
      <FilePreview result={result} />
    </section>
  )
}
