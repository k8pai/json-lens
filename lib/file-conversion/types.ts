import type { ContentInspection } from "../conversion/types"

export const FILE_LIMITS = {
  decoded: 25 * 1024 * 1024,
  encoded: 36 * 1024 * 1024
}
export const PREVIEW_CHARACTERS = 16384
export type EncodingVariant = "base64" | "base64url" | "data-url"
export type FileConversionRequest =
  | {
      mode: "encode"
      file: File
      variant: EncodingVariant
      padding: boolean
      wrap: boolean
      mediaType: string
    }
  | { mode: "decode"; source: string | File; variant: EncodingVariant | "auto" }
export interface FileConversionResult {
  mode: "encode" | "decode"
  bytes: Uint8Array
  fileName: string
  encoded?: string
  variant: EncodingVariant
  inspection: ContentInspection
  textPreview?: string
  truncated: boolean
}
export type FileWorkerMessage =
  | { kind: "progress"; value: number; label: string }
  | { kind: "result"; result: FileConversionResult }
  | { kind: "error"; error: string }
