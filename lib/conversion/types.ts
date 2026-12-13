/** The lossless common model supported by structured-data converters. */
export type DataValue =
  null | boolean | number | string | DataValue[] | { [key: string]: DataValue }

export interface FormatMetadata {
  id: string
  label: string
  extension: string
  mimeType: string
  description: string
  sample: string
  notes: string[]
  serializationOptions?: readonly {
    id: string
    label: string
    description: string
    defaultValue: string
    choices?: readonly { value: string; label: string }[]
  }[]
}

export type FormatAdapter = FormatMetadata &
  (
    | {
        kind?: "data" | "text"
        parse(source: string): unknown
        serialize(
          value: DataValue,
          indent: number,
          options: Readonly<Record<string, string>>
        ): string
      }
    | {
        kind: "encoding"
        decode(source: string): {
          bytes: Uint8Array
          declaredMediaType?: string
        }
        encode(
          bytes: Uint8Array,
          options: Readonly<Record<string, string>>
        ): string
      }
  )

export interface ContentInspection {
  byteLength: number
  declaredMediaType?: string
  signature?: {
    id?: string
    label: string
    mimeType: string
    extension: string
    preview?: import("../file-inspection/types").PreviewKind
  }
  utf8: boolean
  text: boolean
  candidates: string[]
}

export interface DecodedContent {
  inspection: ContentInspection
  bytes: Uint8Array
}

export interface TransformRequest {
  from: string
  to: string
  source: string
  indent?: number
  options?: Record<string, string>
}

export type TransformResult = (
  { ok: true; output: string; notes: string[] } | { ok: false; error: string }
) & { decoded?: DecodedContent }
