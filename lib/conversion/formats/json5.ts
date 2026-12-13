import JSON5 from "json5"
import type { FormatAdapter } from "../types"

export default {
  id: "json5",
  label: "JSON5",
  extension: "json5",
  mimeType: "application/json5",
  description: "JSON with comments, trailing commas, and unquoted keys",
  sample:
    "{\n  // Application settings\n  name: 'JSON Lens',\n  enabled: true,\n  tags: ['devtools', 'conversion'],\n}\n",
  notes: [
    "JSON5 comments and original formatting are not preserved. Conversion accepts data only; JavaScript expressions are not evaluated. Non-finite numbers and unsafe integers are rejected."
  ],
  parse: (source) => JSON5.parse(source),
  serialize: (value, indent) => JSON5.stringify(value, null, indent) + "\n"
} satisfies FormatAdapter
