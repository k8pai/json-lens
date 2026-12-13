import type { FormatAdapter } from "../types"

export default {
  kind: "text",
  id: "text",
  label: "Text",
  extension: "txt",
  mimeType: "text/plain",
  description: "Plain UTF-8 text",
  sample: '{"name":"JSON Lens","enabled":true}',
  notes: [
    "Text conversions preserve original UTF-8 content. Converting text to a structured format validates it with that format's parser; it does not guess a format."
  ],
  parse: (source) => source,
  serialize: (value) => String(value)
} satisfies FormatAdapter
