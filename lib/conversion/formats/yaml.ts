import { Document, isScalar, parseDocument, visit } from "yaml"
import type { FormatAdapter } from "../types"

export default {
  id: "yaml",
  label: "YAML",
  extension: "yaml",
  mimeType: "application/yaml",
  description: "Readable configuration and structured documents",
  sample:
    "name: JSON Lens\nenabled: true\ntags:\n  - devtools\n  - conversion\n",
  notes: [
    "YAML 1.2 core schema; one document at a time. Comments, anchors, and original formatting are not preserved. Mapping keys must be strings. Custom tags and merge keys are not supported."
  ],
  parse(source) {
    const doc = parseDocument(source, {
      version: "1.2",
      schema: "core",
      strict: true,
      uniqueKeys: true,
      intAsBigInt: true,
      merge: false
    })
    const problem = doc.errors[0] ?? doc.warnings[0]
    if (problem) throw new Error(problem.message)
    if (doc.directives?.yaml.version !== "1.2")
      throw new Error(
        "Only YAML 1.2 is supported. Remove the YAML 1.1 directive."
      )
    if (doc.contents === null)
      throw new Error(
        "Enter a YAML document. Use null for an explicit null value."
      )
    visit(doc, {
      Scalar(_, scalar) {
        if (
          typeof scalar.value === "bigint" &&
          scalar.value.toString() === "0" &&
          scalar.source?.startsWith("-")
        )
          throw new Error(
            "Negative zero cannot be preserved in every format. Use a string instead."
          )
      },
      Pair(_, pair) {
        if (
          isScalar(pair.key) &&
          pair.key.value === "<<" &&
          pair.key.type === "PLAIN"
        )
          throw new Error(
            "YAML merge keys are not supported; expand the mapping first, or quote << for a literal key."
          )
      }
    })
    return doc.toJS({ mapAsMap: true, maxAliasCount: 50 })
  },
  serialize(value, indent) {
    const doc = new Document(value, { version: "1.2", schema: "core" })
    visit(doc, {
      Pair(_, pair) {
        // Quote the literal key so it cannot be mistaken for YAML's merge syntax.
        if (isScalar(pair.key) && pair.key.value === "<<")
          pair.key.type = "QUOTE_DOUBLE"
      }
    })
    return doc.toString({ indent, lineWidth: 0 })
  }
} satisfies FormatAdapter
