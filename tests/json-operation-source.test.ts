import assert from "node:assert/strict"
import test from "node:test"
import { runInNewContext } from "node:vm"
import { createJsonLensProcessedData } from "../lib/json-lens.ts"
import {
  readOperationSource,
  OPERATION_SOURCE_LIMITS,
} from "../lib/json-operation-source.ts"
import { serializeExport, type ExportFormat } from "../lib/json-exports.ts"
import { processExportRequest } from "../lib/json-export-request.ts"
import {
  buildContractBundle,
  generateFetchSnippet,
  generateFixtureFile,
  generatePathAssertions,
  generatePathList,
  inspectWebhookPayload,
} from "../lib/json-schema-contracts.ts"

const cases = [null, false, 0, "", [], {}, { id: 1, name: "Pai" }]

test("operation parsing preserves valid falsy documents without retaining a global parsed tree", () => {
  for (const value of cases) {
    const input = JSON.stringify(value)
    const processed = createJsonLensProcessedData(input)
    assert.equal(processed.parseResult.error, null)
    assert.equal("value" in processed.parseResult, false)
    const source = readOperationSource(input)
    assert.ok(source.ok)
    assert.deepEqual(source.value, value)
  }
  assert.equal(readOperationSource("").ok, false)
  assert.equal(readOperationSource('{"id":}').ok, false)
})

test("generation rejects byte, depth and node workloads beyond declared limits", () => {
  for (const input of [
    JSON.stringify("x".repeat(OPERATION_SOURCE_LIMITS.bytes)),
    JSON.stringify(
      Array.from({ length: OPERATION_SOURCE_LIMITS.nodes }, () => 0)
    ),
    "[".repeat(OPERATION_SOURCE_LIMITS.depth + 1) +
      "0" +
      "]".repeat(OPERATION_SOURCE_LIMITS.depth + 1),
  ]) {
    const result = readOperationSource(input)
    assert.equal(result.ok, false)
    if (!result.ok) assert.match(result.error, /Generation supports/)
  }
})

test("every contract export uses the active source and matches the worker/fallback request path", () => {
  const formats: ExportFormat[] = [
    "json-schema",
    "typescript",
    "zod",
    "openapi",
  ]
  for (const value of cases) {
    const input = JSON.stringify(value)
    const bundle = buildContractBundle(value, "Root", 4)
    const expected = {
      "json-schema": bundle.jsonSchemaText,
      typescript: bundle.typeScript,
      zod: bundle.zodSchema,
      openapi: bundle.openApiSchema,
    }
    for (const format of formats) {
      const request = {
        id: 7,
        input,
        format,
        rows: [],
        columns: [],
        indentationWidth: 4,
      }
      const direct = serializeExport(request)
      assert.equal(direct, expected[format as keyof typeof expected])
      assert.deepEqual(processExportRequest(request), {
        id: 7,
        ok: true,
        output: direct,
      })
    }
  }
  const request = {
    id: 1,
    input: '{"name":"Pai"}',
    format: "json-schema" as const,
    rows: [],
    columns: [],
    indentationWidth: 2,
  }
  assert.match(serializeExport(request), /"name"/)
  assert.doesNotMatch(
    serializeExport({ ...request, input: '{"email":"pai@example.com"}' }),
    /"name"/
  )
  assert.match(
    serializeExport({ ...request, input: '{"email":"pai@example.com"}' }),
    /"email"/
  )
})

test("invalid and oversized contract requests fail rather than producing null-shaped exports", () => {
  for (const input of [
    "",
    '{"id":}',
    JSON.stringify("x".repeat(OPERATION_SOURCE_LIMITS.bytes)),
  ]) {
    const request = {
      id: 8,
      input,
      format: "json-schema" as const,
      rows: [],
      columns: [],
      indentationWidth: 2,
    }
    assert.throws(() => serializeExport(request))
    const result = processExportRequest(request)
    assert.equal(result.ok, false)
    if (!result.ok) assert.ok(result.error)
    assert.equal(
      serializeExport({ ...request, format: "json" }),
      input,
      "Raw export must preserve original text"
    )
  }
})

test("generated assertions execute with typed values, array indices, and escaped property names", () => {
  const payload = {
    number: 2,
    bool: false,
    empty: "",
    nil: null,
    list: [0, true],
    "a.b": { 'quote"/key': "value" },
    object: {},
    array: [],
  }
  let checked = 0
  const expect = (actual: unknown) => ({
    toEqual(expected: unknown) {
      assert.deepEqual(actual, JSON.parse(JSON.stringify(expected)))
      checked += 1
    },
  })
  const script = generatePathAssertions(payload)
  runInNewContext(script, { payload, expect })
  assert.equal(checked, 9)
  assert.throws(() =>
    runInNewContext(script, { payload: { ...payload, number: "2" }, expect })
  )
  for (const value of cases)
    runInNewContext(generatePathAssertions(value), { payload: value, expect })
})

test("fixtures and fetch snippets preserve real payload values, including __proto__ members", async () => {
  for (const value of [
    ...cases,
    JSON.parse('{"__proto__":{"kept":true},"nested":{"__proto__":0}}'),
  ]) {
    const fixture = generateFixtureFile(value)
      .replace(/^export const \w+ = /, "globalThis.result = ")
      .replace(/ as const\n$/, "\n")
    const context: { result?: unknown } = {}
    runInNewContext(fixture, context)
    assert.equal(JSON.stringify(context.result), JSON.stringify(value))
    const code = generateFetchSnippet(value, "https://example.com/test")
    const run = new Function(
      "fetch",
      `return (async () => { ${code}; return data })()`
    )
    const result = await run(async (url: string, options: { body: string }) => {
      assert.equal(url, "https://example.com/test")
      assert.equal(options.body, JSON.stringify(value))
      return { ok: true, json: async () => ({ received: true }) }
    })
    assert.deepEqual(result, { received: true })
  }
})

test("path and webhook inspection reflects payload types and zero-valued identity fields", () => {
  const paths = generatePathList({ id: 0, active: false, note: null })
  assert.equal(paths.find((item) => item.path === "$.id")?.example, "0")
  assert.equal(paths.find((item) => item.path === "$.active")?.example, "false")
  assert.equal(paths.find((item) => item.path === "$.note")?.example, "null")
  assert.equal(inspectWebhookPayload({ id: 0, timestamp: 0 }).objectId, "0")
  assert.equal(inspectWebhookPayload({ id: 0, timestamp: 0 }).timestamp, "0")
})
