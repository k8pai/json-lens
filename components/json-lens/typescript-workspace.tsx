"use client"

import { useMemo, useState } from "react"
import { ClipboardIcon, DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { copyText, downloadText, generateTypes } from "@/lib/json-lens"
import { readOperationSource } from "@/lib/json-operation-source"
import { WorkbenchSplit } from "./workbench-split"
import { useJsonLens } from "./json-lens-provider"
import { EditorPane } from "./editor-pane"

export function TypeScriptWorkspace() {
  const lens = useJsonLens()
  const [rootName, setRootName] = useState("Root")
  const source = useMemo(
    () => readOperationSource(lens.jsonInput),
    [lens.jsonInput]
  )
  const output = useMemo(
    () => (source.ok ? generateTypes(source.value, rootName || "Root") : ""),
    [source, rootName]
  )
  return (
    <section className="workbench">
      <div className="workbench-toolbar">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Root name
          <Input
            aria-label="Root type name"
            className="h-7 w-36 font-mono text-xs"
            value={rootName}
            onChange={(event) => setRootName(event.target.value)}
          />
        </label>
        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            disabled={!output}
            onClick={async () => {
              await copyText(output)
              lens.notify("TypeScript copied.")
            }}
          >
            <ClipboardIcon />
            Copy TypeScript
          </Button>
          <Button
            variant="outline"
            disabled={!output}
            onClick={() =>
              downloadText("json-lens-types.ts", output, "text/typescript")
            }
          >
            <DownloadIcon />
            Download .ts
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
          badge="Source"
        />
        <EditorPane
          title="TypeScript Output"
          value={output}
          onChange={() => undefined}
          readOnly
          badge="Inferred interfaces"
        />
      </WorkbenchSplit>
    </section>
  )
}
