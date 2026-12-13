"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  decodeBase64Document,
  MAX_DOCUMENT_BYTES,
  readBase64Query,
  validatePdf,
} from "@/lib/base64-document"

type DocumentPreview = { url: string; name: string; size: number }

export function PdfWorkspace() {
  const [document, setDocument] = useState<DocumentPreview | null>(null)
  const [input, setInput] = useState("")
  const [error, setError] = useState("")
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const objectUrl = useRef<string | null>(null)
  const request = useRef(0)

  const showPdf = useCallback(
    (bytes: Uint8Array<ArrayBuffer>, name = "document.pdf") => {
      validatePdf(bytes)
      const url = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" })
      )
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
      objectUrl.current = url
      setDocument({ url, name, size: bytes.length })
      setInput("")
      setError("")
    },
    []
  )

  useEffect(() => {
    let active = true
    function readLocation() {
      if (!active) return
      const url = new URL(window.location.href)
      const search = url.search
      const hash = url.hash
      url.searchParams.delete("base64")
      // Fragments never reach the server, avoiding request-size limits for real PDFs.
      const fragment = new URLSearchParams(hash.slice(1))
      if (fragment.has("base64")) {
        fragment.delete("base64")
        url.hash = fragment.toString()
      }
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`
      )
      try {
        const encoded = readBase64Query(hash) ?? readBase64Query(search)
        if (encoded !== null) showPdf(decodeBase64Document(encoded))
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to open this PDF."
        )
      }
      setReady(true)
    }
    // Defer initialization so Strict Mode cleanup cannot consume the URL payload twice.
    queueMicrotask(readLocation)
    window.addEventListener("hashchange", readLocation)
    const pendingRequest = request
    return () => {
      active = false
      window.removeEventListener("hashchange", readLocation)
      pendingRequest.current++
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    }
  }, [showPdf])

  useEffect(() => {
    if (!ready || !input.trim()) return
    const id = request.current
    // Let a paste render before decoding; edits cancel the previous attempt.
    const timer = setTimeout(() => {
      if (id !== request.current) return
      try {
        showPdf(decodeBase64Document(input))
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to open this PDF.")
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [input, ready, showPdf])

  async function openFile(file: File) {
    const id = ++request.current
    setInput("")
    setBusy(true)
    setError("")
    try {
      if (file.size > MAX_DOCUMENT_BYTES)
        throw new Error("Choose a PDF smaller than 25 MiB.")
      const bytes = new Uint8Array(await file.arrayBuffer())
      if (id === request.current) showPdf(bytes, file.name)
    } catch (cause) {
      if (id === request.current)
        setError(
          cause instanceof Error ? cause.message : "Unable to read this file."
        )
    } finally {
      if (id === request.current) setBusy(false)
    }
  }

  return (
    <div
      className="flex h-full min-h-[calc(100svh-3rem)] flex-col bg-background"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        const file = event.dataTransfer.files[0]
        if (file) void openFile(file)
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <FileTextIcon className="size-5 text-primary" />
          <span className="text-xs font-medium">PDF Viewer</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            <UploadIcon data-icon="inline-start" />
            {busy ? "Opening…" : "Open PDF"}
          </Button>
          {document && (
            <>
              <Button asChild variant="outline">
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLinkIcon data-icon="inline-start" />
                  Open in tab
                </a>
              </Button>
              <Button asChild>
                <a href={document.url} download={document.name}>
                  <DownloadIcon data-icon="inline-start" />
                  Download
                </a>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Close document"
                aria-label="Close document"
                onClick={() => {
                  request.current++
                  setBusy(false)
                  if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
                  objectUrl.current = null
                  setDocument(null)
                  setError("")
                }}
              >
                <XIcon />
              </Button>
            </>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          aria-label="Choose PDF file"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.currentTarget.value = ""
            if (file) void openFile(file)
          }}
        />
      </header>

      <div className="flex w-full flex-1 flex-col gap-(--space-panel) p-(--space-page)">
        {error && (
          <p role="alert" id="pdf-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {document ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="min-w-0 truncate font-medium">{document.name}</p>
              <p className="text-xs text-muted-foreground">
                {(document.size / 1024).toLocaleString(undefined, {
                  maximumFractionDigits: 1,
                })}{" "}
                KiB · PDF document
              </p>
            </div>
            <div className="flex-1 overflow-hidden rounded-xl border bg-background shadow-sm">
              <iframe
                src={document.url}
                title={`PDF preview: ${document.name}`}
                className="h-[calc(100dvh-13rem)] min-h-[420px] w-full"
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Preview unavailable? Use Open in tab or Download. Viewing controls
              depend on your browser.
            </p>
          </>
        ) : (
          <Card className="m-auto w-full max-w-4xl">
            <CardHeader>
              <CardTitle>Open a PDF, instantly</CardTitle>
              <CardDescription>
                Paste base64 content or choose a PDF from your device. Decoding
                happens in your browser.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileTextIcon />
                  </EmptyMedia>
                  <EmptyTitle>
                    {ready ? "Drop a PDF file here" : "Reading document…"}
                  </EmptyTitle>
                  <EmptyDescription>
                    PDF files up to 25 MiB. Standard base64, URL-safe base64,
                    and PDF data URLs are supported.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
              <div>
                <FieldGroup>
                  <Field data-invalid={!!error}>
                    <FieldLabel htmlFor="pdf-base64">Base64 content</FieldLabel>
                    <Textarea
                      id="pdf-base64"
                      value={input}
                      onChange={(event) => {
                        request.current++
                        setBusy(false)
                        setError("")
                        setInput(event.target.value)
                      }}
                      placeholder="JVBERi0… or data:application/pdf;base64,…"
                      className="h-32 max-h-64 field-sizing-fixed resize-y overflow-auto font-mono"
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      aria-invalid={!!error}
                      aria-describedby={error ? "pdf-base64-hint pdf-error" : "pdf-base64-hint"}
                    />
                  </Field>
                </FieldGroup>
                <p id="pdf-base64-hint" className="mt-2 text-xs text-muted-foreground">
                  Your PDF opens automatically after pasting valid Base64.
                </p>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Open <code>/pdf#base64=…</code> to load a PDF from a link
                without sending its content to the server. Query parameters (
                <code>?base64=…</code>) work only for small payloads because
                servers limit URL size. The content is removed from the address
                bar after reading. Documents stay in memory; refreshing or
                leaving this page clears them. For larger files, use Open PDF.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
