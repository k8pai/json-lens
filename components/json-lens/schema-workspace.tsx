"use client"

import { useMemo, useState } from "react"
import {
  ClipboardIcon,
  DownloadIcon,
  GitCompareArrowsIcon,
  ListChecksIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { readOperationSource } from "@/lib/json-operation-source"
import { copyText, downloadText } from "@/lib/json-lens"
import {
  buildContractBundle,
  compareSchemaDocuments,
  inferJsonSchema,
  type ContractBundle,
} from "@/lib/json-schema-contracts"

import { EditorPane } from "./editor-pane"
import { JsonCodeEditor } from "./json-code-editor"
import { WorkbenchSplit } from "./workbench-split"
import { useJsonLens } from "./json-lens-provider"

type ContractOutput = "json-schema" | "typescript" | "zod" | "openapi"

const OUTPUT_LABELS: Record<ContractOutput, string> = {
  "json-schema": "JSON Schema",
  typescript: "TypeScript",
  zod: "Zod",
  openapi: "OpenAPI",
}

export function SchemaWorkspace() {
  const lens = useJsonLens()
  const [outputType, setOutputType] = useState<ContractOutput>("json-schema")
  const [comparisonSchemaText, setComparisonSchemaText] = useState("")
  const [schemaDiffMessage, setSchemaDiffMessage] = useState("")
  const [schemaDiffRows, setSchemaDiffRows] = useState<
    Array<{ path: string; left: string; right: string }>
  >([])
  const source = useMemo(
    () => readOperationSource(lens.jsonInput),
    [lens.jsonInput]
  )
  const bundle = useMemo<ContractBundle | null>(
    () =>
      source.ok
        ? buildContractBundle(source.value, "Root", lens.indentationWidth)
        : null,
    [source, lens.indentationWidth]
  )
  const output = bundle ? getContractOutput(bundle, outputType) : ""

  async function copyOutput() {
    await copyText(output)
    lens.notify(`${OUTPUT_LABELS[outputType]} copied.`)
  }

  function downloadOutput() {
    const extension =
      outputType === "typescript" || outputType === "zod" ? "ts" : "json"
    downloadText(
      `json-lens-${outputType}.${extension}`,
      output,
      extension === "ts" ? "text/typescript" : "application/json"
    )
    lens.notify(`${OUTPUT_LABELS[outputType]} downloaded.`)
  }

  function compareSchemas() {
    if (!bundle) return

    const parsed = readOperationSource(comparisonSchemaText)
    if (!parsed.ok) {
      setSchemaDiffRows([])
      setSchemaDiffMessage(parsed.error)
      return
    }

    const rows = compareSchemaDocuments(
      bundle.jsonSchema,
      inferJsonSchema(parsed.value)
    )
    setSchemaDiffRows(rows)
    setSchemaDiffMessage(rows.length ? "" : "No schema differences found.")
    lens.notify("Schema comparison complete.")
  }

  return (
    <section className="workbench">
      <div className="workbench-toolbar">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Output
          <Select
            value={outputType}
            onValueChange={(value) => setOutputType(value as ContractOutput)}
          >
            <SelectTrigger className="h-7 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(OUTPUT_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <span className="hidden text-xs text-muted-foreground md:inline">
          Generated from the active source
        </span>
        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            title="Copy generated contract"
            disabled={!bundle}
            onClick={copyOutput}
          >
            <ClipboardIcon />
            Copy
          </Button>
          <Button
            variant="outline"
            title="Download generated contract"
            disabled={!bundle}
            onClick={downloadOutput}
          >
            <DownloadIcon />
            Download
          </Button>
        </div>
      </div>
      {!source.ok && (
        <p role="status" className="border-b p-4 text-xs text-muted-foreground">
          {!source.ok && source.error}
        </p>
      )}
      <WorkbenchSplit>
        <EditorPane
          title="JSON Input"
          value={lens.jsonInput}
          onChange={lens.setJsonInput}
          badge="Sample payload"
        />
        <EditorPane
          title={`Generated ${OUTPUT_LABELS[outputType]}`}
          value={output}
          onChange={() => undefined}
          readOnly
          badge={OUTPUT_LABELS[outputType]}
        />
      </WorkbenchSplit>
      <details className="border-t p-4">
        <summary className="cursor-pointer text-xs font-medium">
          Contract insights & schema comparison
        </summary>
        <div className="mt-4 space-y-4">
          {bundle ? (
            <div className="grid gap-4 xl:grid-cols-3">
              <SignalPanel
                title="Optional fields"
                rows={bundle.optionalFields.map((item) => [
                  item.path,
                  item.detail,
                ])}
              />
              <SignalPanel
                title="Nullable fields"
                rows={bundle.nullableFields.map((item) => [
                  item.path,
                  item.detail,
                ])}
              />
              <SignalPanel
                title="Enum candidates"
                rows={bundle.enumCandidates.map((item) => [
                  item.path,
                  item.values.map(String).join(", "),
                ])}
              />
            </div>
          ) : null}

          <Card>
            <CardHeader className="gap-2 sm:grid-cols-[1fr_auto]">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <GitCompareArrowsIcon className="size-4" />
                  Compare schema
                </CardTitle>
                <CardDescription>
                  Paste another example payload or schema-like JSON to compare
                  its inferred shape.
                </CardDescription>
              </div>
              <Button
                title="Compare schemas"
                disabled={!bundle || !comparisonSchemaText.trim()}
                onClick={compareSchemas}
              >
                <GitCompareArrowsIcon data-icon="inline-start" />
                Compare
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <JsonCodeEditor
                aria-label="Schema comparison JSON"
                placeholder="Paste another payload or schema JSON."
                value={comparisonSchemaText}
                onChange={setComparisonSchemaText}
                onContextCopy={lens.notify}
              />
              {schemaDiffMessage ? (
                <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                  {schemaDiffMessage}
                </p>
              ) : null}
              {schemaDiffRows.length ? (
                <div className="max-h-80 overflow-auto rounded-md border">
                  {schemaDiffRows.map((row) => (
                    <div
                      key={row.path}
                      className="grid gap-2 border-b p-3 text-xs md:grid-cols-[1fr_1fr_1fr]"
                    >
                      <span className="font-mono">{row.path}</span>
                      <span>Current: {row.left}</span>
                      <span>Comparison: {row.right}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </details>
    </section>
  )
}

function getContractOutput(bundle: ContractBundle, outputType: ContractOutput) {
  if (outputType === "json-schema") return bundle.jsonSchemaText
  if (outputType === "typescript") return bundle.typeScript
  if (outputType === "zod") return bundle.zodSchema
  return bundle.openApiSchema
}

function SignalPanel({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecksIcon className="size-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length ? (
          <div className="max-h-64 overflow-auto rounded-md border">
            {rows.slice(0, 80).map(([path, detail]) => (
              <div
                key={`${path}:${detail}`}
                className="grid gap-1 border-b p-2 text-xs"
              >
                <span className="font-mono">{path}</span>
                <span className="text-muted-foreground">{detail}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            No signals found.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
