import { transform } from "./transform"
import type { TransformRequest } from "./types"

self.onmessage = (event: MessageEvent<TransformRequest>) => {
  self.postMessage(transform(event.data))
}
