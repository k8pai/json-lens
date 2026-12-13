export type PreviewKind = "image" | "pdf" | "audio" | "video" | "download"
export interface FileTypeMatch {
  id: string
  label: string
  mimeType: string
  extension: string
  preview: PreviewKind
}
/** Inspectors identify header evidence only; they never execute, decompress or decode media. */
export interface FileInspector {
  id: string
  inspect(bytes: Uint8Array): FileTypeMatch | undefined
}
