"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import type {
  FileConversionRequest,
  FileConversionResult,
  FileWorkerMessage
} from "@/lib/file-conversion/types"

export function useFileConversion(request: FileConversionRequest | null) {
  const worker = useRef<Worker | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [state, setState] = useState<{
    request: FileConversionRequest
    pending: boolean
    progress: number
    label: string
    result?: FileConversionResult
    error?: string
  }>()
  const stop = useCallback(() => {
    worker.current?.terminate()
    worker.current = null
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])
  useEffect(() => () => stop(), [request, stop])
  function run() {
    if (!request) return
    stop()
    setState({ request, pending: true, progress: 0, label: "Starting" })
    try {
      const task = new Worker(
        new URL(
          "../lib/file-conversion/file-conversion.worker.ts",
          import.meta.url
        )
      )
      worker.current = task
      const fail = (error: string) => {
        if (worker.current !== task) return
        stop()
        setState({
          request,
          pending: false,
          progress: 0,
          label: "Failed",
          error
        })
      }
      task.onmessage = (event: MessageEvent<FileWorkerMessage>) => {
        if (worker.current !== task) return
        const message = event.data
        if (message.kind === "progress")
          setState({
            request,
            pending: true,
            progress: message.value,
            label: message.label
          })
        else if (message.kind === "error") fail(message.error)
        else {
          stop()
          setState({
            request,
            pending: false,
            progress: 1,
            label: "Complete",
            result: message.result
          })
        }
      }
      task.onerror = () =>
        fail("The file worker failed. Try again or reload the page.")
      timer.current = setTimeout(
        () => fail("Processing timed out. Try a smaller file."),
        60000
      )
      task.postMessage(request)
    } catch {
      stop()
      setState({
        request,
        pending: false,
        progress: 0,
        label: "Failed",
        error: "This browser could not start the file worker."
      })
    }
  }
  const current = state?.request === request ? state : undefined
  return {
    run,
    clear: () => {
      stop()
      setState(undefined)
    },
    cancel: () => {
      stop()
      setState(undefined)
    },
    pending: current?.pending ?? false,
    progress: current?.progress ?? 0,
    label: current?.label ?? "Ready",
    result: current?.result,
    error: current?.error
  }
}
