import assert from "node:assert/strict"
import test from "node:test"
import { parse } from "yaml"
import {
  getConversion,
  getConversions,
  formats
} from "../lib/conversion/registry.ts"
import { CONVERSION_LIMITS, transform } from "../lib/conversion/transform.ts"
import { getConversionSample } from "../lib/conversion/samples.ts"

function output(from: string, to: string, source: string) {
  const result = transform({ from, to, source })
  if (!result.ok) assert.fail(result.error)
  return result.output
}
function rejects(source: string, pattern: RegExp, from = "yaml") {
  const result = transform({
    from,
    to: from === "yaml" ? "json" : "yaml",
    source
  })
  assert.equal(result.ok, false, "Expected conversion to fail")
  if (!result.ok) assert.match(result.error, pattern)
}

test("registered adapters create every directed card and route; examples execute", () => {
  assert.equal(getConversions().length, formats.length * (formats.length - 1))
  for (const item of getConversions()) {
    assert.equal(getConversion(item.slug)?.from.id, item.from.id)
    assert.ok(
      output(item.from.id, item.to.id, getConversionSample(item.from, item.to))
    )
  }
  assert.equal(getConversion("unknown-to-json"), undefined)
  assert.equal(
    transform({ from: "unknown", to: "json", source: "x=1" }).ok,
    false
  )
})

test("TOML tables and arrays of tables preserve data across all adapters", () => {
  const source =
    'title = "പൈ"\nenabled = false\ncount = 0\ntags = []\n\n[owner]\nname = "Pai"\n\n[[servers]]\nport = 8080\n\n[[servers]]\nport = 8081\n'
  const expected = {
    title: "പൈ",
    enabled: false,
    count: 0,
    tags: [],
    owner: { name: "Pai" },
    servers: [{ port: 8080 }, { port: 8081 }]
  }
  for (const format of ["json", "yaml", "json5"]) {
    const converted = output("toml", format, source)
    const back = output(format, "toml", converted)
    assert.deepEqual(JSON.parse(output("toml", "json", back)), expected)
  }
  for (const source of [
    "{}",
    '{"__proto__":{"polluted":true},"constructor":"literal"}'
  ])
    assert.deepEqual(
      JSON.parse(output("toml", "json", output("json", "toml", source))),
      JSON.parse(source)
    )
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
})

test("TOML rejects null instead of silently omitting it, dates and unsafe numbers", () => {
  for (const source of [
    '{"a":null}',
    '{"nested":{"a":null}}',
    '{"items":[1,null]}',
    "null"
  ]) {
    const result = transform({ from: "json", to: "toml", source })
    assert.ok(!result.ok)
    if (!result.ok) assert.match(result.error, /null|root/i)
  }
  for (const source of [
    "date = 2026-12-12",
    "time = 12:30:00",
    "n = 9007199254740993",
    "n = inf",
    "x = 1\nx = 2"
  ]) {
    const result = transform({ from: "toml", to: "json", source })
    assert.ok(!result.ok, source)
  }
  assert.deepEqual(JSON.parse(output("toml", "json", 'date = "2026-12-12"')), {
    date: "2026-12-12"
  })
})

test("TOML wraps array and scalar roots with a visible configurable key and keeps object roots intact", () => {
  for (const source of [
    "[]",
    "[1,2,3]",
    '[{"id":1},{"id":2}]',
    "false",
    "0",
    '""',
    '"പൈ"'
  ]) {
    const value = JSON.parse(source)
    for (const from of ["json", "yaml", "json5"]) {
      const result = transform({
        from,
        to: "toml",
        source,
        options: { rootKey: "items" }
      })
      if (!result.ok) assert.fail(result.error)
      assert.deepEqual(JSON.parse(output("toml", "json", result.output)), {
        items: value
      })
    }
    assert.deepEqual(
      JSON.parse(output("toml", "json", output("json", "toml", source))),
      { value }
    )
  }
  for (const rootKey of ["__proto__", "my.values", "records"]) {
    const result = transform({
      from: "json",
      to: "toml",
      source: "[1]",
      options: { rootKey }
    })
    if (!result.ok) assert.fail(result.error)
    assert.deepEqual(
      JSON.parse(output("toml", "json", result.output)),
      JSON.parse(`{${JSON.stringify(rootKey)}:[1]}`)
    )
  }
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
  const emptyKey = transform({
    from: "json",
    to: "toml",
    source: "[1]",
    options: { rootKey: " " }
  })
  assert.ok(!emptyKey.ok)
  if (!emptyKey.ok) assert.match(emptyKey.error, /root key/i)
  const object = transform({
    from: "json",
    to: "toml",
    source: '{"value":1}',
    options: { rootKey: "items" }
  })
  if (!object.ok) assert.fail(object.error)
  assert.deepEqual(JSON.parse(output("toml", "json", object.output)), {
    value: 1
  })
})

test("JSON5 supports comments, trailing commas and Unicode without evaluating expressions", () => {
  assert.deepEqual(
    JSON.parse(
      output(
        "json5",
        "json",
        "{ /* config */ name: 'പൈ', enabled: false, n: 0x10, items: [1, 2,], }"
      )
    ),
    { name: "പൈ", enabled: false, n: 16, items: [1, 2] }
  )
  for (const source of [
    "null",
    "0",
    "false",
    '"hello"',
    "[1,2]",
    '{"__proto__":{"polluted":true}}'
  ])
    assert.deepEqual(
      JSON.parse(output("json5", "json", output("json", "json5", source))),
      JSON.parse(source)
    )
  for (const source of [
    "{n: Infinity}",
    "{n: NaN}",
    "{n: 9007199254740993}",
    "{x: (() => 1)()}",
    "{x: undefined}"
  ])
    assert.equal(transform({ from: "json5", to: "json", source }).ok, false)
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
})

test("JSON and YAML round-trip nested data, Unicode, null, booleans and ambiguous strings", () => {
  const source =
    '{"name":"പൈ 👋","empty":"","nothing":null,"enabled":false,"zero":0,"values":["yes","true","null","2026-12-12","01"],"nested":{"x":2.5},"<<":"literal"}'
  const yaml = output("json", "yaml", source)
  assert.deepEqual(JSON.parse(output("yaml", "json", yaml)), JSON.parse(source))
  assert.deepEqual(parse(yaml), JSON.parse(source))
  for (const value of ["null", "false", "0", '"hello"', "[]", "{}"])
    assert.deepEqual(
      JSON.parse(output("yaml", "json", output("json", "yaml", value))),
      JSON.parse(value)
    )
})

test("YAML 1.2 dates and yes/no stay strings; anchors expand with explicit policy notes", () => {
  const result = transform({
    from: "yaml",
    to: "json",
    source: "date: 2026-12-12\nanswer: yes\nbase: &base [1, 2]\ncopy: *base"
  })
  assert.ok(result.ok)
  if (result.ok) {
    assert.deepEqual(JSON.parse(result.output), {
      date: "2026-12-12",
      answer: "yes",
      base: [1, 2],
      copy: [1, 2]
    })
    assert.ok(result.notes.some((note) => note.includes("Comments")))
  }
})

test("reject malformed, duplicate, multi-document, tagged and non-string-key YAML", () => {
  rejects("a: [1", /flow sequence|end|expected/i)
  rejects("a: 1\na: 2", /unique/i)
  rejects("a: 1\n---\nb: 2", /multiple|single/i)
  rejects("a: !custom value", /tag/i)
  rejects("1: one", /keys must be strings/i)
  rejects("? [a, b]\n: value", /keys must be strings/i)
  rejects("%YAML 1.1\n---\na: yes", /1.2/i)
  rejects("# only a comment", /document/i)
  rejects("base: &base {a: 1}\ncopy: {<<: *base}", /merge keys/i)
  rejects("[bad", /JSON|Unexpected|Expected/i, "json")
})

test("reject lossy numbers and cyclic aliases without polluting object prototypes", () => {
  for (const value of [".nan", ".inf", "-.inf", "9007199254740993", "-0"])
    rejects(`number: ${value}`, /finite|precision|zero/i)
  rejects('{"n":9007199254740993}', /precision/i, "json")
  rejects("a: &a [*a]", /cyclic/i)
  const source =
    '{"__proto__":{"polluted":true},"constructor":"literal","prototype":7}'
  assert.deepEqual(
    JSON.parse(output("yaml", "json", output("json", "yaml", source))),
    JSON.parse(source)
  )
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
})

test("bound source bytes, expanded nodes, depth, aliases and output size", () => {
  rejects('"' + "x".repeat(CONVERSION_LIMITS.bytes) + '"', /1 MiB/i, "json")
  rejects(JSON.stringify(Array(10001).fill(0)), /10,000/i, "json")
  rejects("[".repeat(66) + "0" + "]".repeat(66), /64/i, "json")
  rejects(
    "a: &a [1]\nb: [" + Array(60).fill("*a").join(",") + "]",
    /alias count/i
  )
  rejects('text: "' + "\\0".repeat(180000) + '"', /1 MiB/i)
})
