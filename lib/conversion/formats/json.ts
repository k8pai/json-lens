import type { FormatAdapter } from "../types"

export default {
  id: "json",
  label: "JSON",
  extension: "json",
  mimeType: "application/json",
  description: "Structured data for APIs and applications",
  sample:
    '{\n  "name": "JSON Lens",\n  "enabled": true,\n  "tags": ["devtools", "conversion"]\n}',
  notes: [],
  parse: (source) => JSON.parse(source),
  serialize: (value, indent) => JSON.stringify(value, null, indent) + "\n"
} satisfies FormatAdapter
