import { matches } from "../helpers"
import type { FileInspector } from "../types"

function frame(bytes: Uint8Array, offset: number) {
  if (
    offset + 4 > bytes.length ||
    bytes[offset] !== 255 ||
    (bytes[offset + 1] & 224) !== 224
  )
    return
  const version = (bytes[offset + 1] >> 3) & 3
  const layer = (bytes[offset + 1] >> 1) & 3
  const rateIndex = bytes[offset + 2] >> 4
  const sampleIndex = (bytes[offset + 2] >> 2) & 3
  if (
    version === 1 ||
    layer !== 1 ||
    rateIndex === 0 ||
    rateIndex === 15 ||
    sampleIndex === 3
  )
    return
  const rates =
    version === 3
      ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
      : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
  const sample =
    [44100, 48000, 32000][sampleIndex] /
    (version === 3 ? 1 : version === 2 ? 2 : 4)
  const length =
    Math.floor(
      ((version === 3 ? 144 : 72) * rates[rateIndex] * 1000) / sample
    ) +
    ((bytes[offset + 2] >> 1) & 1)
  return { length, version, sampleIndex }
}
export default {
  id: "mp3",
  inspect(bytes) {
    const tagged =
      matches(bytes, "ID3") &&
      bytes.length >= 10 &&
      bytes[3] >= 2 &&
      bytes[3] <= 4 &&
      bytes.subarray(6, 10).every((value) => value < 128)
    const first = frame(bytes, 0)
    const second = first && frame(bytes, first.length)
    if (
      tagged ||
      (first &&
        second &&
        first.version === second.version &&
        first.sampleIndex === second.sampleIndex)
    )
      return {
        id: "mp3",
        label: "MP3",
        mimeType: "audio/mpeg",
        extension: "mp3",
        preview: "audio"
      }
  }
} satisfies FileInspector
