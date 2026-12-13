"use client"

import { useEffect, useMemo, useState } from "react"
import {
  CheckCircle2Icon,
  BracesIcon,
  MoreHorizontalIcon,
  ClipboardIcon,
  EraserIcon,
  FileUpIcon,
  PlayIcon,
  WrapTextIcon,
  Wand2Icon,
} from "lucide-react"
import { toast } from "sonner"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { copyText, parseJson, stringifyPretty } from "@/lib/json-lens"
import { WorkbenchSplit } from "./workbench-split"
import { useJsonLens } from "./json-lens-provider"
import { EditorPane } from "./editor-pane"

export function FormatterWorkspace() {
  const lens = useJsonLens()
  const [minified, setMinified] = useState(false)
  // Large documents retain the provider's worker / preview safeguards.
  const parsed = useMemo(
    () => (lens.largeDataMode ? null : parseJson(lens.jsonInput)),
    [lens.jsonInput, lens.largeDataMode]
  )
  const output =
    parsed && !parsed.error
      ? minified
        ? JSON.stringify(parsed.value)
        : stringifyPretty(parsed.value, lens.indentationWidth)
      : ""
  useEffect(() => {
    if (lens.jsonInput) toast.dismiss("formatter-clear")
  }, [lens.jsonInput])
  useEffect(() => {
    function format(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault()
        setMinified(false)
        lens.beautifyJson()
      }
    }
    window.addEventListener("keydown", format)
    return () => window.removeEventListener("keydown", format)
  }, [lens])
  return (
    <section className="workbench">
      <div className="workbench-toolbar">
        <Button
          title="Format JSON (Ctrl / ⌘ Enter)"
          disabled={!parsed || !!parsed.error}
          onClick={() => {
            setMinified(false)
            lens.beautifyJson()
          }}
        >
          <Wand2Icon />
          Format JSON
        </Button>
        <Button
          variant="outline"
          disabled={!output}
          onClick={() => {
            setMinified(true)
            lens.minifyJson()
          }}
        >
          <WrapTextIcon />
          Minify
        </Button>
        <Button
          variant="outline"
          disabled={!output}
          onClick={async () => {
            try {
              await copyText(output)
              lens.notify("Formatted output copied.", {
                tone: "success",
                id: "formatter-copy",
              })
            } catch {
              lens.notify(
                "Clipboard unavailable. Select the output and copy it manually.",
                { tone: "error", id: "formatter-copy" }
              )
            }
          }}
        >
          <ClipboardIcon />
          Copy
        </Button>
        <Button
          variant="ghost"
          disabled={!lens.jsonInput}
          onClick={() => {
            const previous = lens.jsonInput
            lens.setJsonInput("")
            lens.notify("Editor cleared.", {
              id: "formatter-clear",
              action: {
                label: "Undo",
                onClick: () =>
                  lens.setJsonInput((current) =>
                    current === "" ? previous : current
                  ),
              },
            })
          }}
        >
          <EraserIcon />
          Clear
        </Button>
        <label className="ml-1 flex items-center gap-2 border-l pl-3 text-xs text-muted-foreground">
          Indent
          <Select
            value={String(lens.indentationWidth)}
            onValueChange={(value) => lens.setIndentationWidth(Number(value))}
          >
            <SelectTrigger
              aria-label="Indentation"
              className="h-7 w-28 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2, 4, 8].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} spaces
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="More source actions"
                title="More source actions"
              >
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => lens.fileInputRef.current?.click()}
              >
                <FileUpIcon />
                Upload JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" onClick={lens.loadSample}>
            <PlayIcon />
            Sample
          </Button>
          {parsed && !parsed.error && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-700 dark:text-emerald-300">
              <CheckCircle2Icon className="size-3" />
              Valid JSON
            </span>
          )}
        </div>
      </div>
      {parsed?.error && lens.jsonInput && (
        <p
          role="alert"
          className="border-b border-destructive/25 bg-destructive/5 px-4 py-3 text-xs text-destructive"
        >
          {parsed.error}
          {parsed.line ? ` · Ln ${parsed.line}, Col ${parsed.column}` : ""}
        </p>
      )}
      <WorkbenchSplit>
        <EditorPane
          title="Input JSON"
          value={lens.jsonInput}
          onChange={lens.setJsonInput}
          badge="Editable"
        />
        <EditorPane
          title="Formatted Output"
          value={output}
          onChange={() => undefined}
          readOnly
          badge={minified ? "Minified" : `${lens.indentationWidth} spaces`}
          emptyState={
            <Empty className="h-full border-0">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BracesIcon />
                </EmptyMedia>
                <EmptyTitle>
                  {lens.jsonInput.trim()
                    ? "Waiting for valid JSON"
                    : "No JSON to format"}
                </EmptyTitle>
                <EmptyDescription>
                  {lens.jsonInput.trim()
                    ? "Resolve the input issue to see the formatted result."
                    : "Paste JSON in the input editor or load a sample payload."}
                </EmptyDescription>
              </EmptyHeader>
              {!lens.jsonInput.trim() && (
                <Button variant="outline" onClick={lens.loadSample}>
                  Load sample payload
                </Button>
              )}
            </Empty>
          }
        />
      </WorkbenchSplit>
    </section>
  )
}
