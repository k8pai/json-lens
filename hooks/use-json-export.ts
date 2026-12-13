"use client"

import { useEffect, useRef, useState } from "react"
import {
  processExportRequest,
  type ExportWorkerRequest,
  type ExportWorkerResponse,
} from "@/lib/json-export-request"

type ExportInput = Omit<ExportWorkerRequest, "id">

export function useJsonExport(request: ExportInput) {
  const workerRef = useRef<Worker | null>(null)
  const requestId = useRef(0)
  const [job, setJob] = useState<{
    request: ExportInput
    running: boolean
    response?: ExportWorkerResponse
  } | null>(null)

  // Identity tags hide an old result immediately, before effect cleanup runs.
  const current = job?.request === request ? job : null
  useEffect(
    () => () => {
      requestId.current += 1
      workerRef.current?.terminate()
      workerRef.current = null
    },
    [request]
  )

  function cancel() {
    requestId.current += 1
    workerRef.current?.terminate()
    workerRef.current = null
    setJob(null)
  }

  function generate() {
    cancel()
    const id = ++requestId.current
    setJob({ request, running: true })
    const input = { ...request, id }
    if (typeof Worker === "undefined") {
      setJob({ request, running: false, response: processExportRequest(input) })
      return
    }
    try {
      const worker = new Worker(
        new URL("../lib/json-export.worker.ts", import.meta.url),
        { type: "module" }
      )
      workerRef.current = worker
      worker.onmessage = (event: MessageEvent<ExportWorkerResponse>) => {
        if (
          requestId.current !== id ||
          event.data.id !== id ||
          workerRef.current !== worker
        )
          return
        worker.terminate()
        workerRef.current = null
        setJob({ request, running: false, response: event.data })
      }
      worker.onerror = () => {
        if (requestId.current !== id || workerRef.current !== worker) return
        worker.terminate()
        workerRef.current = null
        setJob({
          request,
          running: false,
          response: {
            id,
            ok: false,
            error: "Export worker failed. Try again or narrow the source.",
          },
        })
      }
      worker.postMessage(input)
    } catch (error) {
      workerRef.current?.terminate()
      workerRef.current = null
      setJob({
        request,
        running: false,
        response: {
          id,
          ok: false,
          error:
            error instanceof Error ? error.message : "Could not start export.",
        },
      })
    }
  }

  return {
    generate,
    cancel,
    isExporting: current?.running ?? false,
    output: current?.response?.ok ? current.response.output : "",
    error:
      current?.response && !current.response.ok ? current.response.error : "",
  }
}
