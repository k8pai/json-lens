import { matches } from "../helpers"
import type { FileInspector } from "../types"
export default {
  id: "mp4",
  inspect(bytes) {
    if (bytes.length < 16 || !matches(bytes, "ftyp", 4)) return
    const size = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength
    ).getUint32(0)
    if (size < 16 || size > bytes.length || size % 4 !== 0 || size > 65536)
      return
    const brands: string[] = [String.fromCharCode(...bytes.subarray(8, 12))]
    for (let offset = 16; offset < size; offset += 4)
      brands.push(String.fromCharCode(...bytes.subarray(offset, offset + 4)))
    // ISO-BMFF also carries images. Do not mislabel AVIF/HEIF as video.
    if (
      brands.some((brand) =>
        [
          "avif",
          "avis",
          "heic",
          "heix",
          "hevc",
          "hevx",
          "mif1",
          "msf1"
        ].includes(brand)
      )
    )
      return
    if (brands.some((brand) => ["M4A ", "M4B ", "M4P "].includes(brand)))
      return {
        id: "mp4",
        label: "MPEG-4 audio container",
        mimeType: "audio/mp4",
        extension: "m4a",
        preview: "audio"
      }
    if (
      brands.some((brand) =>
        [
          "isom",
          "iso2",
          "iso3",
          "iso4",
          "iso5",
          "iso6",
          "iso8",
          "mp41",
          "mp42",
          "avc1",
          "dash",
          "M4V ",
          "MSNV"
        ].includes(brand)
      )
    )
      return {
        id: "mp4",
        label: "MP4 container",
        mimeType: "video/mp4",
        extension: "mp4",
        preview: "video"
      }
  }
} satisfies FileInspector
