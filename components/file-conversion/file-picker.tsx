"use client"
import { useRef } from "react"
import { FileUpIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function FilePicker({
  file,
  onChange,
  label,
  accept,
  maxBytes
}: {
  file: File | null
  onChange: (file: File | null) => void
  label: string
  accept?: string
  maxBytes: number
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div
      className="rounded-lg border border-dashed bg-muted/20 p-5"
      onDragOver={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
      onDrop={(event) => {
        event.preventDefault()
        event.stopPropagation()
        const file = event.dataTransfer.files[0]
        if (file) onChange(file)
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => input.current?.click()}>
          <FileUpIcon />
          {label}
        </Button>
        <input
          ref={input}
          type="file"
          accept={accept}
          className="hidden"
          aria-label={label}
          onChange={(event) => {
            onChange(event.target.files?.[0] ?? null)
            event.target.value = ""
          }}
        />
        {file && (
          <>
            <span className="max-w-full break-all text-xs">
              {file.name} · {file.size.toLocaleString()} bytes
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange(null)}
              aria-label="Clear selected file"
            >
              <XIcon />
              Clear
            </Button>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Or drop a file here. Up to {maxBytes / 1024 / 1024} MiB. Processing
        stays in your browser.
      </p>
    </div>
  )
}
