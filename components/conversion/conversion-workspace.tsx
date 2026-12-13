"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeftIcon,
  ArrowLeftRightIcon,
  ClipboardIcon,
  DownloadIcon,
  FileUpIcon,
  Loader2Icon,
  PlayIcon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { WorkbenchSplit } from "@/components/json-lens/workbench-split"
import { useJsonLens } from "@/components/json-lens/json-lens-provider"
import { getConversion } from "@/lib/conversion/registry"
import { CONVERSION_LIMITS } from "@/lib/conversion/transform"
import { copyText, downloadText } from "@/lib/json-lens"
import { notify } from "@/lib/notifications"
import { useConversion } from "@/hooks/use-conversion"
import { ConversionEditor } from "./conversion-editor"
import { useConversionDrafts } from "./conversion-drafts"
import { SerializationOptions } from "./serialization-options"
import { ContentInspectionPanel } from "./content-inspection"
import { MAX_ENCODED_BYTES, decodeUtf8 } from "@/lib/conversion/base64"
import { getConversionSample } from "@/lib/conversion/samples"

export function ConversionWorkspace({ slug }: { slug: string }) {
  const conversion = getConversion(slug)!
  const { from, to } = conversion
  const { drafts, setDraft } = useConversionDrafts()
  const source = drafts[from.id] ?? ""
  const [indent, setIndent] = useState(2)
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (to.serializationOptions ?? []).map((option) => [
        option.id,
        option.defaultValue
      ])
    )
  )
  const [fileError, setFileError] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)
  const uploadVersion = useRef(0)
  useEffect(
    () => () => {
      uploadVersion.current++
    },
    []
  )
  const router = useRouter()
  const lens = useJsonLens()
  const request = useMemo(
    () => ({ from: from.id, to: to.id, source, indent, options }),
    [from.id, to.id, source, indent, options]
  )
  const { run, cancel, pending, result } = useConversion(request)
  const output = !fileError && result?.ok ? result.output : ""
  const error = fileError || (result && !result.ok ? result.error : "")
  const notes = [...new Set([...from.notes, ...to.notes])]
  function edit(value: string) {
    uploadVersion.current++
    setFileError("")
    setDraft(from.id, value)
  }
  async function upload(file: File) {
    const version = ++uploadVersion.current
    cancel()
    setFileError("")
    const limit =
      from.kind === "encoding" ? MAX_ENCODED_BYTES : CONVERSION_LIMITS.bytes
    if (file.size > limit) {
      setFileError(
        `File exceeds the ${from.kind === "encoding" ? "2" : "1"} MiB conversion limit.`
      )
      return
    }
    try {
      let text: string
      try {
        text = decodeUtf8(new Uint8Array(await file.arrayBuffer()))
      } catch {
        throw new Error(
          "Upload a UTF-8 text or encoded file. To inspect binary content, supply its Base64 representation."
        )
      }
      if (version === uploadVersion.current) {
        setFileError("")
        setDraft(from.id, text)
      }
    } catch (error) {
      if (version === uploadVersion.current)
        setFileError(
          error instanceof Error ? error.message : "Unable to read this file."
        )
    }
  }
  return (
    <section className="workbench">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4">
        <div>
          <Link
            href="/convert"
            className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3" /> All converters
          </Link>
          <h1 className="text-lg font-semibold">{conversion.title}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Convert a single document locally. Your source stays unchanged.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            if (output) setDraft(to.id, output)
            router.push(`/convert/${to.id}-to-${from.id}`)
          }}
        >
          <ArrowLeftRightIcon /> Swap formats
        </Button>
      </div>
      <div className="workbench-toolbar">
        <Button onClick={run} disabled={!source.length || pending}>
          {pending ? <Loader2Icon className="animate-spin" /> : <PlayIcon />}
          Convert to {to.label}
        </Button>
        {pending && (
          <Button variant="outline" onClick={cancel}>
            Cancel
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => edit(getConversionSample(from, to))}
        >
          Sample
        </Button>
        <Button variant="outline" onClick={() => fileInput.current?.click()}>
          <FileUpIcon /> Upload
        </Button>
        <input
          ref={fileInput}
          type="file"
          className="hidden"
          aria-label={`Upload ${from.label}`}
          accept={`.${from.extension},${from.id === "yaml" ? ".yml," : ""}text/plain,${from.mimeType}`}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void upload(file)
            event.target.value = ""
          }}
        />
        {from.id === "json" && (
          <Button variant="ghost" onClick={() => edit(lens.jsonInput)}>
            Use workspace JSON
          </Button>
        )}
        <Button variant="ghost" disabled={!source} onClick={() => edit("")}>
          Clear
        </Button>
        {to.kind !== "encoding" && to.kind !== "text" && (
          <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            Indent
            <Select
              value={String(indent)}
              onValueChange={(value) => setIndent(Number(value))}
            >
              <SelectTrigger
                aria-label="Conversion indentation"
                className="w-28"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {[2, 4, 8].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} spaces
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </label>
        )}
        <Button
          variant="outline"
          disabled={!output}
          onClick={async () => {
            try {
              await copyText(output)
              notify("Converted output copied.", { tone: "success" })
            } catch {
              notify("Unable to copy output.", { tone: "error" })
            }
          }}
        >
          <ClipboardIcon /> Copy
        </Button>
        <Button
          variant="outline"
          disabled={!output}
          onClick={() =>
            downloadText(`converted.${to.extension}`, output, to.mimeType)
          }
        >
          <DownloadIcon /> Download
        </Button>
      </div>
      <SerializationOptions format={to} value={options} onChange={setOptions} />
      {!fileError && result?.decoded && (
        <ContentInspectionPanel decoded={result.decoded} />
      )}
      {error && (
        <p
          role="alert"
          className="mx-4 mt-3 whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <p
        role="status"
        aria-live="polite"
        className="px-4 pt-3 text-xs text-muted-foreground"
      >
        {error
          ? "Conversion needs attention. Review the error above."
          : pending
            ? "Converting…"
            : result?.ok
              ? "Conversion complete. Ready to copy or download."
              : "Ready · 1 MiB decoded/text · 2 MiB encoded · Structured data: 10,000 values / 64 levels"}
      </p>
      <WorkbenchSplit className="!h-[65svh] !min-h-96 max-md:!h-auto">
        <ConversionEditor
          label={`${from.label} input`}
          value={source}
          onChange={edit}
          placeholder={`Paste ${from.label} here, upload a file, or load a sample.`}
          invalid={!!error}
        />
        <ConversionEditor
          label={`${to.label} output`}
          value={output}
          readOnly
          placeholder={
            pending ? "Converting…" : "Converted output will appear here."
          }
        />
      </WorkbenchSplit>
      {notes.length > 0 && (
        <aside
          className="mx-4 mb-4 rounded-md border bg-muted/20 p-3 text-xs leading-6 text-muted-foreground"
          aria-label="Conversion policies"
        >
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </aside>
      )}
    </section>
  )
}
