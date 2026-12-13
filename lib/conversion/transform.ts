import { formats, getFormat } from "./registry"
import { MAX_ENCODED_BYTES, decodeUtf8 } from "./base64"
import { inspectContent } from "./inspect-content"
import type {
  DataValue,
  DecodedContent,
  TransformRequest,
  TransformResult
} from "./types"

export const CONVERSION_LIMITS = {
  bytes: 1024 * 1024,
  nodes: 10000,
  depth: 64
} as const

/** Validate every adapter's output. Reject unsupported values rather than dropping/coercing them. */
function normalize(input: unknown): DataValue {
  let nodes = 0
  const ancestors = new Set<object>()
  function visit(value: unknown, depth: number): DataValue {
    if (++nodes > CONVERSION_LIMITS.nodes)
      throw new Error("Conversion is limited to 10,000 values.")
    if (depth > CONVERSION_LIMITS.depth)
      throw new Error("Conversion is limited to 64 nesting levels.")
    if (
      value === null ||
      typeof value === "string" ||
      typeof value === "boolean"
    )
      return value
    if (typeof value === "bigint") {
      const number = Number(value)
      if (!Number.isSafeInteger(number))
        throw new Error(
          "Integer exceeds JSON's safe precision range. Quote it as a string to preserve it."
        )
      return number
    }
    if (typeof value === "number") {
      if (
        !Number.isFinite(value) ||
        (Number.isInteger(value) && !Number.isSafeInteger(value))
      )
        throw new Error(
          "Non-finite numbers and integers outside JSON's safe precision range cannot be converted. Use strings instead."
        )
      if (Object.is(value, -0))
        throw new Error(
          "Negative zero cannot be preserved in every format. Use a string instead."
        )
      return value
    }
    if (typeof value !== "object")
      throw new Error(
        "This value cannot be represented as structured JSON data."
      )
    if (ancestors.has(value))
      throw new Error("Cyclic aliases cannot be represented in JSON.")
    ancestors.add(value)
    try {
      if (Array.isArray(value))
        return value.map((item) => visit(item, depth + 1))
      if (
        !(value instanceof Map) &&
        Object.getPrototypeOf(value) !== Object.prototype &&
        Object.getPrototypeOf(value) !== null
      )
        throw new Error(
          "Only plain objects, arrays, and JSON scalar values can be converted."
        )
      const entries =
        value instanceof Map ? value.entries() : Object.entries(value)
      const output: Record<string, DataValue> = Object.create(null)
      for (const [key, item] of entries) {
        if (typeof key !== "string")
          throw new Error(
            "Mapping keys must be strings. Quote numeric and boolean YAML keys."
          )
        output[key] = visit(item, depth + 1)
      }
      return output
    } finally {
      ancestors.delete(value)
    }
  }
  return visit(input, 0)
}

/** The single conversion entry point, shared by workers, tests and future callers. */
export function transform({
  from,
  to,
  source,
  indent = 2,
  options = {}
}: TransformRequest): TransformResult {
  let decoded: DecodedContent | undefined
  try {
    const reader = getFormat(from)
    const writer = getFormat(to)
    if (!reader || !writer || from === to)
      throw new Error("Choose two different supported formats.")
    if (![2, 4, 8].includes(indent))
      throw new Error("Indentation must be 2, 4, or 8 spaces.")
    if (!source.length || (reader.kind !== "text" && !source.trim()))
      throw new Error(`Enter ${reader.label} to convert.`)
    const inputLimit =
      reader.kind === "encoding" ? MAX_ENCODED_BYTES : CONVERSION_LIMITS.bytes
    if (new TextEncoder().encode(source).byteLength > inputLimit)
      throw new Error(
        `Input exceeds the ${reader.kind === "encoding" ? "2" : "1"} MiB conversion limit.`
      )
    const settings = Object.fromEntries(
      (writer.serializationOptions ?? []).map((option) => [
        option.id,
        option.defaultValue
      ])
    )
    const configuration = { ...settings, ...options }
    let output: string
    if (reader.kind === "encoding") {
      const payload = reader.decode(source)
      const inspection = inspectContent(
        payload.bytes,
        formats,
        payload.declaredMediaType
      )
      decoded = { bytes: payload.bytes, inspection }
      if (writer.kind === "encoding")
        output = writer.encode(payload.bytes, configuration)
      else {
        if (inspection.signature)
          throw new Error(
            `Decoded content matches a ${inspection.signature.label} signature. Download the decoded file; it cannot be parsed as ${writer.label}.`
          )
        const text = decodeUtf8(payload.bytes)
        if (!inspection.text)
          throw new Error(
            "Decoded data contains binary control bytes. Download the decoded file instead."
          )
        output =
          writer.kind === "text"
            ? text
            : writer.serialize(
                normalize(writer.parse(text)),
                indent,
                configuration
              )
      }
    } else if (writer.kind === "encoding") {
      if (reader.kind !== "text") normalize(reader.parse(source))
      output = writer.encode(new TextEncoder().encode(source), configuration)
    } else if (writer.kind === "text") output = source
    else if (reader.kind === "text")
      output = writer.serialize(
        normalize(writer.parse(source)),
        indent,
        configuration
      )
    else
      output = writer.serialize(
        normalize(reader.parse(source)),
        indent,
        configuration
      )
    const outputLimit =
      writer.kind === "encoding" ? MAX_ENCODED_BYTES : CONVERSION_LIMITS.bytes
    if (new TextEncoder().encode(output).byteLength > outputLimit)
      throw new Error(
        `Output exceeds the ${writer.kind === "encoding" ? "2" : "1"} MiB conversion limit.`
      )
    return {
      ok: true,
      output,
      notes: [...new Set([...reader.notes, ...writer.notes])],
      decoded
    }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to convert this document.",
      decoded
    }
  }
}
