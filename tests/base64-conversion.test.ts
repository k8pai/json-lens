import assert from "node:assert/strict"
import test from "node:test"
import {
  decodeBase64,
  encodeBase64,
  MAX_DECODED_BYTES
} from "../lib/conversion/base64.ts"
import { transform } from "../lib/conversion/transform.ts"

function convert(
  from: string,
  to: string,
  source: string,
  options?: Record<string, string>
) {
  const result = transform({ from, to, source, options })
  if (!result.ok) assert.fail(result.error)
  return result
}

test("Base64 follows RFC vectors and preserves UTF-8 text, whitespace and BOM bytes exactly", () => {
  for (const [plain, encoded] of [
    ["f", "Zg=="],
    ["fo", "Zm8="],
    ["foo", "Zm9v"],
    ["foob", "Zm9vYg=="],
    ["fooba", "Zm9vYmE="],
    ["foobar", "Zm9vYmFy"]
  ]) {
    assert.equal(convert("text", "base64", plain).output, encoded)
    assert.equal(convert("base64", "text", encoded).output, plain)
    assert.equal(
      convert("base64", "text", encoded.replace(/=+$/, "")).output,
      plain
    )
  }
  for (const source of [
    "പൈ 👋 漢字",
    " \r\n\t ",
    "\ufeffhello",
    "line one\nline two"
  ]) {
    assert.equal(
      convert("base64", "text", convert("text", "base64", source).output)
        .output,
      source
    )
  }
  const json = '{\n  "value": false, "zero": 0, "missing": null\n}\n'
  assert.equal(
    convert("base64", "text", convert("json", "base64", json).output).output,
    json
  )
})

test("Base64URL variants, padding and 76-column CRLF wrapping preserve arbitrary bytes", () => {
  const bytes = Uint8Array.from({ length: 256 }, (_, i) => i)
  const base64 = encodeBase64(bytes)
  assert.match(base64, /[+/]/)
  const url = convert("base64", "base64url", base64).output
  assert.doesNotMatch(url, /[+/=]/)
  assert.deepEqual(decodeBase64(url, "url").bytes, bytes)
  assert.equal(convert("base64url", "base64", url).output, base64)
  assert.equal(convert("text", "base64", "f", { padding: "omit" }).output, "Zg")
  assert.equal(
    convert("text", "base64url", "f", { padding: "include" }).output,
    "Zg=="
  )
  const wrapped = convert("base64url", "base64", url, { lineWrap: "76" }).output
  assert.ok(wrapped.includes("\r\n"))
  assert.ok(
    wrapped
      .split("\r\n")
      .slice(0, -1)
      .every((line) => line.length === 76)
  )
  assert.deepEqual(decodeBase64(wrapped).bytes, bytes)
  assert.equal(
    transform({ from: "base64", to: "base64", source: base64 }).ok,
    false
  )
})

test("malformed alphabets, padding, non-zero pad bits and limits fail explicitly", () => {
  for (const source of [
    "A",
    "Zg=",
    "Zg===",
    "Z=g=",
    "AB==",
    "AB",
    "AAB=",
    "Zg==!",
    "Zg\u00a0==",
    "-_8="
  ])
    assert.throws(() => decodeBase64(source), /invalid/i)
  assert.throws(() => decodeBase64("+/8=", "url"), /invalid/i)
  assert.throws(
    () => decodeBase64("A".repeat(Math.ceil(MAX_DECODED_BYTES / 3) * 4)),
    /1 MiB/i
  )
  assert.throws(
    () => encodeBase64(new Uint8Array(MAX_DECODED_BYTES + 1)),
    /1 MiB/i
  )
  assert.equal(
    transform({
      from: "text",
      to: "base64",
      source: "hello",
      options: { padding: "bad" }
    }).ok,
    false
  )
})

test("data URLs preserve bytes and report declared types separately from signature matches", () => {
  const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 255])
  const result = transform({
    from: "data-url",
    to: "text",
    source: `data:application/pdf;base64,${encodeBase64(png)}`
  })
  assert.equal(result.ok, false)
  assert.equal(result.decoded?.inspection.signature?.label, "PNG")
  assert.equal(result.decoded?.inspection.declaredMediaType, "application/pdf")
  assert.deepEqual(result.decoded?.bytes, png)
  const uri = convert("text", "data-url", "പൈ", {
    mediaType: "text/plain"
  }).output
  assert.equal(convert("data-url", "text", uri).output, "പൈ")
  assert.equal(
    convert("data-url", "text", "data:text/plain;charset=utf-8;base64,Zg%3D%3D")
      .output,
    "f"
  )
  for (const source of [
    "data:text/plain,hello",
    "data:bad;base64,Zg==",
    "data:text/plain;base64,%XX"
  ])
    assert.equal(transform({ from: "data-url", to: "text", source }).ok, false)
})

test("inspection labels overlapping text candidates and unknown binary without claiming certainty", () => {
  const json = convert(
    "base64",
    "text",
    encodeBase64(new TextEncoder().encode('{"a":1}'))
  )
  assert.ok(json.decoded?.inspection.candidates.includes("JSON"))
  assert.ok(json.decoded?.inspection.candidates.includes("JSON5"))
  const plain = convert(
    "base64",
    "text",
    encodeBase64(new TextEncoder().encode("hello world"))
  )
  assert.deepEqual(plain.decoded?.inspection.candidates, [])
  for (const bytes of [
    Uint8Array.from([255, 254, 0]),
    Uint8Array.from([0, 1, 2])
  ]) {
    const result = transform({
      from: "base64",
      to: "text",
      source: encodeBase64(bytes)
    })
    assert.equal(result.ok, false)
    assert.equal(result.decoded?.inspection.text, false)
    assert.equal(result.decoded?.inspection.signature, undefined)
  }
  const decodedJSON = convert(
    "base64",
    "json",
    encodeBase64(new TextEncoder().encode("false"))
  )
  assert.equal(JSON.parse(decodedJSON.output), false)
  const invalid = transform({
    from: "base64",
    to: "json",
    source: encodeBase64(new TextEncoder().encode("name: Pai"))
  })
  assert.equal(invalid.ok, false)
  assert.ok(invalid.decoded?.inspection.candidates.includes("YAML"))
})

test("binary header detection stays bounded to signature matches", () => {
  for (const [header, label] of [
    ["%PDF-1.7", "PDF"],
    ["GIF89a", "GIF"],
    ["PK\x03\x04", "ZIP container"],
    ["\xff\xd8\xff", "JPEG"],
    ["\x1f\x8b\x08", "GZIP"],
    ["RIFF\0\0\0\0WEBP", "WebP"]
  ]) {
    const bytes = Uint8Array.from(header, (c) => c.charCodeAt(0))
    const result = convert("base64", "base64url", encodeBase64(bytes))
    assert.equal(result.decoded?.inspection.signature?.label, label)
    assert.equal(result.decoded?.inspection.text, false)
  }
})
