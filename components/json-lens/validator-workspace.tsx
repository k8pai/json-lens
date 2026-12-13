"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { BugIcon, CheckCircle2Icon, EraserIcon } from "lucide-react"
import type { JsonValidationReport } from "@/lib/json-validation"
import { EditorPane } from "./editor-pane"
import { WorkbenchSplit } from "./workbench-split"
import { useJsonLens } from "./json-lens-provider"
import {
  ValidationRepairPanel,
  ValidationReportPanel,
} from "./validation-repair-panel"

export function ValidatorWorkspace() {
  const lens = useJsonLens()
  const [report, setReport] = useState<JsonValidationReport | null>(null)
  const [activeMarkerId, setActiveMarkerId] = useState<string>()
  const markers = report?.issues.map((issue) => ({
    id: issue.id,
    kind:
      issue.severity === "error"
        ? ("validation-error" as const)
        : ("validation-warning" as const),
    from: issue.offset,
    to: issue.offset + issue.length,
    message: issue.message,
  }))
  return (
    <section className="workbench">
      <div className="workbench-toolbar">
        <Button variant="outline" onClick={lens.loadSample}>
          <CheckCircle2Icon />
          Load valid sample
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            lens.setJsonInput('{\n  "name": "JSON Lens",\n  "valid": true,\n}')
          }
        >
          <BugIcon />
          Test syntax error
        </Button>
        <Button variant="ghost" onClick={() => lens.setJsonInput("")}>
          <EraserIcon />
          Clear
        </Button>
        <span className="ml-auto text-xs text-muted-foreground">
          {report
            ? report.strictValid
              ? "Valid RFC 8259 JSON"
              : `${report.errorCount} errors · ${report.warningCount} warnings`
            : "Ready to validate"}
        </span>
      </div>
      <WorkbenchSplit>
        <EditorPane
          title="JSON Source"
          value={lens.jsonInput}
          onChange={(value) => {
            lens.setJsonInput(value)
            setReport(null)
          }}
          markers={markers}
          activeMarkerId={activeMarkerId}
        />
        <div className="min-h-0 space-y-4 overflow-y-auto bg-background p-4">
          <ValidationRepairPanel
            sourceJson={lens.jsonInput}
            report={report}
            notify={lens.notify}
            onClose={() => {
              setReport(null)
              setActiveMarkerId(undefined)
            }}
            onReportChange={setReport}
          />
          <div className="grid grid-cols-3 gap-2 rounded-md border bg-card p-4 text-xs">
            {[
              ["Keys", lens.jsonStats?.keys ?? 0],
              ["Max depth", lens.jsonStats?.maxDepth ?? 0],
              ["Payload", lens.inputSizeLabel],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-muted-foreground">{label}</p>
                <p className="mt-2 font-mono">{value}</p>
              </div>
            ))}
          </div>
          {report ? (
            <ValidationReportPanel
              sourceJson={lens.jsonInput}
              report={report}
              notify={lens.notify}
              onApplyRepair={(value) => {
                lens.setJsonInput(value)
                setReport(null)
              }}
              onSelectIssue={(issue) => setActiveMarkerId(issue.id)}
            />
          ) : (
            <div className="rounded-md border border-dashed p-6 text-center text-xs text-muted-foreground">
              Validate the source to inspect problems, warnings, and suggested
              repairs.
            </div>
          )}
        </div>
      </WorkbenchSplit>
    </section>
  )
}
