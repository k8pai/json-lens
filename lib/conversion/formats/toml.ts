import { parse, stringify } from "smol-toml"
import type { DataValue, FormatAdapter } from "../types"

function rejectUnsupported(value: unknown, path: string): void {
  if (value === null)
    throw new Error(
      `TOML cannot represent null at ${path}. Remove it or replace it explicitly before converting.`
    )
  if (value instanceof Date)
    throw new Error(
      `TOML date/time at ${path} cannot retain its type in JSON. Quote the date/time as a string before converting.`
    )
  if (Array.isArray(value))
    value.forEach((item, index) => rejectUnsupported(item, `${path}[${index}]`))
  else if (typeof value === "object")
    for (const [key, item] of Object.entries(value))
      rejectUnsupported(item, `${path}[${JSON.stringify(key)}]`)
}

export default {
  id: "toml",
  label: "TOML",
  extension: "toml",
  mimeType: "application/toml",
  description: "Configuration with tables and arrays of tables",
  sample:
    'name = "JSON Lens"\nenabled = true\ntags = ["devtools", "conversion"]\n',
  notes: [
    "TOML wraps root arrays and scalar values under the chosen root key; root objects stay unchanged. Converting back retains this wrapper. Null is unsupported. Native TOML date/time values must be quoted as strings before conversion. Comments and original formatting are not preserved. TOML uses its own table layout rather than the indentation preference."
  ],
  serializationOptions: [
    {
      id: "rootKey",
      label: "Array / scalar root key",
      description:
        "Arrays and scalar values are wrapped under this key. Object roots stay unchanged. Converting back keeps the wrapper.",
      defaultValue: "value"
    }
  ],
  parse(source) {
    const value = parse(source, {
      integersAsBigInt: true,
      unsafeKeyBehaviour: "keep",
      maxDepth: 64
    })
    rejectUnsupported(value, "$")
    return value
  },
  serialize(value: DataValue, _indent, options) {
    // The serializer silently omits null object properties, so reject them first.
    rejectUnsupported(value, "$")
    let document = value
    if (Array.isArray(value) || typeof value !== "object") {
      const rootKey = options.rootKey?.trim()
      if (!rootKey)
        throw new Error(
          "Enter a TOML root key to wrap an array or scalar value, for example value or items."
        )
      // A null-prototype mapping keeps even user-entered __proto__ keys as ordinary data.
      document = Object.create(null) as Record<string, DataValue>
      document[rootKey] = value
    }
    const output = stringify(document as Record<string, DataValue>)
    return output.trim() ? output : "# Empty TOML document\n"
  }
} satisfies FormatAdapter
