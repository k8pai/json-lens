import { inspectors } from "./inspectors.generated"
import type { FileInspector } from "./types"

/** Factory composes interchangeable inspectors; adding a detector does not change the decoder. */
export function createFileInspectionFactory(
  adapters: readonly FileInspector[]
) {
  if (new Set(adapters.map((adapter) => adapter.id)).size !== adapters.length)
    throw new Error("File inspector IDs must be unique.")
  return {
    inspect(bytes: Uint8Array) {
      for (const adapter of adapters) {
        const match = adapter.inspect(bytes)
        if (match) return match
      }
      return undefined
    }
  }
}
export const fileInspectionFactory = createFileInspectionFactory(inspectors)
