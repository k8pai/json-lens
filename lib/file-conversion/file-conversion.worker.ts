import { processFileConversion } from "./operations"
import type { FileConversionRequest, FileWorkerMessage } from "./types"

self.onmessage = async (event: MessageEvent<FileConversionRequest>) => {
  let previous = -1
  const send = (message: FileWorkerMessage) => self.postMessage(message)
  try {
    const result = await processFileConversion(event.data, (value, label) => {
      if (value - previous >= 0.02 || value === 1) {
        previous = value
        send({ kind: "progress", value, label })
      }
    })
    const scope = self as unknown as {
      postMessage: (
        message: FileWorkerMessage,
        transfer: Transferable[]
      ) => void
    }
    scope.postMessage({ kind: "result", result }, [
      result.bytes.buffer as ArrayBuffer
    ])
  } catch (error) {
    send({
      kind: "error",
      error:
        error instanceof Error ? error.message : "Unable to process this file."
    })
  }
}
