import assert from "node:assert/strict"
import test from "node:test"
import {
  createFileInspectionFactory,
  fileInspectionFactory
} from "../lib/file-inspection/factory.ts"
import { inspectors } from "../lib/file-inspection/inspectors.generated.ts"
import {
  processFileConversion,
  safeFileName
} from "../lib/file-conversion/operations.ts"
import { FILE_LIMITS } from "../lib/file-conversion/types.ts"
import {
  getDashboardConversions,
  getFileToolRedirect,
  formats
} from "../lib/conversion/registry.ts"

function ftyp(brand: string, compatible = "mp42") {
  const bytes = new Uint8Array(20)
  new DataView(bytes.buffer).setUint32(0, 20)
  bytes.set(new TextEncoder().encode(`ftyp${brand}`), 4)
  bytes.set(new TextEncoder().encode(compatible), 16)
  return bytes
}
test("file inspection factory composes adapters and identifies audio/video without trusting filenames", () => {
  assert.ok(inspectors.length >= 13)
  assert.throws(
    () => createFileInspectionFactory([inspectors[0], inspectors[0]]),
    /unique/
  )
  const custom = createFileInspectionFactory([
    {
      id: "custom",
      inspect: (bytes) =>
        bytes[0] === 42
          ? {
              id: "custom",
              label: "Custom",
              mimeType: "application/test",
              extension: "test",
              preview: "download"
            }
          : undefined
    }
  ])
  assert.equal(custom.inspect(new Uint8Array([42]))?.id, "custom")
  for (const [header, id] of [
    ["RIFF\0\0\0\0WAVE", "wav"],
    ["RIFF\0\0\0\0WEBP", "webp"],
    ["fLaC", "flac"],
    ["ID3\x04\0\0\0\0\0\0", "mp3"],
    ["\x1a\x45\xdf\xa3\x42\x82\x84webm", "webm"]
  ])
    assert.equal(
      fileInspectionFactory.inspect(
        Uint8Array.from(header, (c) => c.charCodeAt(0))
      )?.id,
      id
    )
  assert.equal(fileInspectionFactory.inspect(ftyp("isom"))?.id, "mp4")
  assert.equal(fileInspectionFactory.inspect(ftyp("M4A "))?.preview, "audio")
  assert.equal(fileInspectionFactory.inspect(ftyp("avif")), undefined)
  const wav = new TextEncoder().encode("RIFF\0\0\0\0WAVE")
  assert.equal(fileInspectionFactory.inspect(wav)?.mimeType, "audio/wav")
  for (let length = 0; length < 16; length++)
    assert.doesNotThrow(() =>
      fileInspectionFactory.inspect(new Uint8Array(length))
    )
  assert.equal(
    fileInspectionFactory.inspect(new TextEncoder().encode("ID3 is just text")),
    undefined
  )
  const frames = new Uint8Array(834)
  frames.set([255, 251, 144, 0])
  frames.set([255, 251, 144, 0], 417)
  assert.equal(fileInspectionFactory.inspect(frames)?.id, "mp3")
  assert.equal(
    fileInspectionFactory.inspect(frames.subarray(0, 417)),
    undefined
  )
  const ogg = new Uint8Array(36)
  ogg.set(new TextEncoder().encode("OggS"))
  ogg[26] = 1
  ogg[27] = 8
  ogg.set(new TextEncoder().encode("OpusHead"), 28)
  assert.equal(fileInspectionFactory.inspect(ogg)?.preview, "audio")
})

test("any binary file round-trips across standard, URL-safe and data URL encodings beyond old text limits", async () => {
  const bytes = Uint8Array.from(
    { length: 1024 * 1024 + 139 },
    (_, index) => index % 256
  )
  const progress: number[] = []
  for (const variant of ["base64", "base64url", "data-url"] as const) {
    const encoded = await processFileConversion(
      {
        mode: "encode",
        file: new File([bytes], "song.mp3", { type: "audio/mpeg" }),
        variant,
        padding: variant !== "base64url",
        wrap: variant === "base64",
        mediaType: ""
      },
      (value) => progress.push(value)
    )
    assert.ok(encoded.encoded)
    if (variant === "base64")
      assert.equal(
        encoded.encoded.replace(/\r\n/g, ""),
        Buffer.from(bytes).toString("base64")
      )
    const decoded = await processFileConversion({
      mode: "decode",
      source: new File(
        [encoded.encoded],
        `song.mp3.${variant === "base64url" ? "b64url" : "b64"}`
      ),
      variant: "auto"
    })
    assert.deepEqual(decoded.bytes, bytes)
    assert.equal(decoded.fileName, "song.mp3")
    assert.equal(decoded.inspection.signature, undefined)
    assert.equal(
      decoded.inspection.declaredMediaType,
      variant === "data-url" ? "audio/mpeg" : undefined
    )
  }
  assert.ok(progress.includes(1))
})

test("unknown data, misleading declarations, empty files and bounded text previews preserve original bytes", async () => {
  const pdf = new TextEncoder().encode("%PDF-1.7\nnot a complete PDF")
  const encoded = await processFileConversion({
    mode: "encode",
    file: new File([pdf], "../../image.png", { type: "image/png" }),
    variant: "data-url",
    padding: true,
    wrap: false,
    mediaType: "image/png"
  })
  const decoded = await processFileConversion({
    mode: "decode",
    source: encoded.encoded!,
    variant: "auto"
  })
  assert.equal(decoded.inspection.declaredMediaType, "image/png")
  assert.equal(decoded.inspection.signature?.id, "pdf")
  assert.equal(decoded.fileName, "decoded.pdf")
  assert.deepEqual(decoded.bytes, pdf)
  const empty = await processFileConversion({
    mode: "encode",
    file: new File([], "empty"),
    variant: "base64",
    padding: true,
    wrap: false,
    mediaType: ""
  })
  assert.equal(empty.encoded, "")
  assert.equal(
    (
      await processFileConversion({
        mode: "decode",
        source: "",
        variant: "auto"
      })
    ).bytes.length,
    0
  )
  const text = "പൈ ".repeat(20000)
  const large = await processFileConversion({
    mode: "encode",
    file: new File([text], "text.txt"),
    variant: "base64url",
    padding: false,
    wrap: false,
    mediaType: ""
  })
  const restored = await processFileConversion({
    mode: "decode",
    source: large.encoded!,
    variant: "auto"
  })
  assert.equal(new TextDecoder().decode(restored.bytes), text)
  assert.ok(restored.truncated)
  assert.ok(restored.textPreview!.length <= 16384)
  assert.doesNotMatch(safeFileName("../../x\u0000.bin"), /[\\/\x00]/)
})

test("file limits reject before reading oversized uploads and malformed data fails", async () => {
  const huge = {
    size: FILE_LIMITS.decoded + 1,
    arrayBuffer: () => {
      throw new Error("must not read")
    }
  } as unknown as File
  await assert.rejects(
    processFileConversion({
      mode: "encode",
      file: huge,
      variant: "base64",
      padding: true,
      wrap: false,
      mediaType: ""
    }),
    /25 MiB/
  )
  const encodedHuge = {
    size: FILE_LIMITS.encoded + 1,
    arrayBuffer: () => {
      throw new Error("must not read")
    }
  } as unknown as File
  await assert.rejects(
    processFileConversion({
      mode: "decode",
      source: encodedHuge,
      variant: "auto"
    }),
    /36 MiB/
  )
  for (const source of ["Zg=", "AB==", "+_8=", "data:text/plain,hello"])
    await assert.rejects(
      processFileConversion({ mode: "decode", source, variant: "auto" })
    )
})

test("dashboard has two generalized file tools and legacy encoding links redirect", () => {
  const cards = getDashboardConversions()
  const textFormats = formats.filter(
    (format) => format.kind !== "encoding"
  ).length
  assert.equal(cards.length, textFormats * (textFormats - 1) + 2)
  assert.equal(
    cards.filter((card) => card.from.id === "base64" || card.to.id === "base64")
      .length,
    2
  )
  assert.equal(getFileToolRedirect("json-to-yaml"), undefined)
  assert.equal(
    getFileToolRedirect("json-to-base64url"),
    "/convert/file-to-base64?source=json&encoding=base64url"
  )
  assert.equal(
    getFileToolRedirect("base64-to-json"),
    "/convert/base64-to-file?source=base64"
  )
})
