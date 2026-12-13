"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { TransformRequest, TransformResult } from "@/lib/conversion/types"

export function useConversion(request: TransformRequest) {
  const worker = useRef<Worker | null>(null)
  const deadline = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [state, setState] = useState<{
    request: TransformRequest
    pending: boolean
    result?: TransformResult
  }>()
  const stop = useCallback(() => {
    worker.current?.terminate()
    worker.current = null
    if (deadline.current) clearTimeout(deadline.current)
    deadline.current = null
  }, [])
  useEffect(() => () => stop(), [request, stop])

  function run() {
    stop()
    setState({ request, pending: true })
    try {
      const task = new Worker(
        new URL("../lib/conversion/conversion.worker.ts", import.meta.url)
      )
      worker.current = task
      const finish = (result: TransformResult) => {
        if (worker.current !== task) return
        stop()
        setState({ request, pending: false, result })
      }
      task.onmessage = (event: MessageEvent<TransformResult>) =>
        finish(event.data)
      task.onerror = () =>
        finish({
          ok: false,
          error: "Conversion worker failed. Try again or reload this page."
        })
      deadline.current = setTimeout(
        () =>
          finish({
            ok: false,
            error:
              "Conversion timed out. Reduce the document size and try again."
          }),
        15000
      )
      task.postMessage(request)
    } catch {
      stop()
      setState({
        request,
        pending: false,
        result: {
          ok: false,
          error: "This browser could not start the conversion worker."
        }
      })
    }
  }
  return {
    run,
    cancel: () => {
      stop()
      setState(undefined)
    },
    pending: state?.request === request && state.pending,
    result: state?.request === request ? state.result : undefined
  }
}
