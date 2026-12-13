import {
  processExportRequest,
  type ExportWorkerRequest,
} from "./json-export-request"

self.onmessage = (event: MessageEvent<ExportWorkerRequest>) => {
  self.postMessage(processExportRequest(event.data))
}
