import { serializeExport, type ExportFormat } from "./json-exports"
import type { FlatRow } from "./json-lens"

export type ExportWorkerRequest = {
  id: number
  columns: string[]
  format: ExportFormat
  indentationWidth: number
  input: string
  rows: FlatRow[]
}
export type ExportWorkerResponse =
  | { id: number; ok: true; output: string }
  | { id: number; ok: false; error: string }

/** The worker and no-Worker fallback execute precisely the same request. */
export function processExportRequest(
  request: ExportWorkerRequest
): ExportWorkerResponse {
  try {
    return { id: request.id, ok: true, output: serializeExport(request) }
  } catch (error) {
    return {
      id: request.id,
      ok: false,
      error: error instanceof Error ? error.message : "Export failed.",
    }
  }
}
