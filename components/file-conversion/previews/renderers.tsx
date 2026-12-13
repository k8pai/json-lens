/* eslint-disable @next/next/no-img-element -- Local Blob previews cannot use the remote image optimizer. */
"use client"
import { useEffect, useRef, type ComponentType } from "react"
import type { FileConversionResult } from "@/lib/file-conversion/types"

export type RendererProps = {
  url: string
  result: FileConversionResult
  onError: () => void
  onMetadata: (value: string) => void
}
function ImagePreview({ url, onError, onMetadata }: RendererProps) {
  // Blob resources are local user-selected files; Next's remote image optimizer is inappropriate.
  return (
    <img
      src={url}
      alt="Decoded image preview"
      className="max-h-[60svh] max-w-full rounded object-contain"
      onError={onError}
      onLoad={(event) =>
        onMetadata(
          `${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight} pixels`
        )
      }
    />
  )
}
function PdfPreview({ url, onError }: RendererProps) {
  return (
    <iframe
      src={url}
      title="Decoded PDF preview"
      className="h-[65svh] w-full rounded border"
      onError={onError}
    />
  )
}
function MediaPreview({
  url,
  onError,
  onMetadata,
  video
}: {
  url: string
  onError: () => void
  onMetadata: (value: string) => void
  video: boolean
}) {
  const media = useRef<HTMLMediaElement | null>(null)
  useEffect(() => {
    const element = media.current
    // Strict Mode replays setup/cleanup; restore the source on every setup.
    if (element) element.src = url
    return () => {
      if (element) {
        element.pause()
        element.removeAttribute("src")
        element.load()
      }
    }
  }, [url])
  const loaded = (element: HTMLMediaElement) =>
    onMetadata(
      Number.isFinite(element.duration)
        ? `${element.duration.toFixed(2)} seconds${element instanceof HTMLVideoElement && element.videoWidth ? ` · ${element.videoWidth} × ${element.videoHeight}` : ""}`
        : "Media metadata loaded"
    )
  return video ? (
    <video
      ref={(element) => {
        media.current = element
      }}
      src={url}
      controls
      playsInline
      preload="metadata"
      className="max-h-[60svh] w-full"
      onError={onError}
      onLoadedMetadata={(event) => loaded(event.currentTarget)}
    />
  ) : (
    <audio
      ref={(element) => {
        media.current = element
      }}
      src={url}
      controls
      preload="metadata"
      className="w-full"
      onError={onError}
      onLoadedMetadata={(event) => loaded(event.currentTarget)}
    />
  )
}
function AudioPreview(props: RendererProps) {
  return <MediaPreview {...props} video={false} />
}
function VideoPreview(props: RendererProps) {
  return <MediaPreview {...props} video />
}
function TextPreview({ result }: RendererProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {result.truncated
          ? "Text preview is truncated; download contains the complete file."
          : "UTF-8 text preview"}
      </p>
      <pre className="max-h-96 overflow-auto whitespace-pre rounded border p-3 font-mono text-xs">
        {result.textPreview}
      </pre>
    </div>
  )
}
function HexPreview({ result }: RendererProps) {
  const bytes = result.bytes.subarray(0, 256)
  const rows = []
  for (let offset = 0; offset < bytes.length; offset += 16)
    rows.push(
      `${offset.toString(16).padStart(8, "0")}  ${Array.from(bytes.subarray(offset, offset + 16), (byte) => byte.toString(16).padStart(2, "0")).join(" ")}`
    )
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Hex preview · first {bytes.length} of{" "}
        {result.bytes.length.toLocaleString()} bytes. Download is available for
        every file type.
      </p>
      <pre className="max-h-96 overflow-auto rounded border p-3 font-mono text-xs">
        {rows.join("\n")}
      </pre>
    </div>
  )
}

/** Preview adapters are independent of signature detectors and the transport codec. */
export function createPreviewFactory(
  adapters: Record<string, ComponentType<RendererProps>>
) {
  return {
    renderers: Object.freeze({ ...adapters }),
    get(kind: string) {
      return adapters[kind] ?? adapters.hex
    }
  }
}
export const previewFactory = createPreviewFactory({
  image: ImagePreview,
  pdf: PdfPreview,
  audio: AudioPreview,
  video: VideoPreview,
  text: TextPreview,
  hex: HexPreview
})
