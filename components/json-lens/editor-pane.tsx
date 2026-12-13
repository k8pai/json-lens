"use client"

import type { ReactNode } from "react"
import { JsonCodeEditor, type JsonEditorMarker } from "./json-code-editor"

export function EditorPane({
  title,
  value,
  onChange,
  readOnly = false,
  badge,
  markers,
  activeMarkerId,
  children,
  emptyState,
}: {
  title: string
  value: string
  onChange: (value: string) => void
  readOnly?: boolean
  badge?: ReactNode
  markers?: JsonEditorMarker[]
  activeMarkerId?: string
  children?: ReactNode
  emptyState?: ReactNode
}) {
  return (
    <section className="editor-pane" aria-label={title}>
      <header className="editor-pane-header">
        <h2>{title}</h2>
        <span className="text-[11px] text-muted-foreground">{badge}</span>
      </header>
      <div className="editor-pane-body">
        {readOnly && !value && emptyState ? (
          emptyState
        ) : (
          <JsonCodeEditor
            aria-label={`${title} editor`}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            markers={markers}
            activeMarkerId={activeMarkerId}
            className="min-h-[500px]"
            placeholder={
              readOnly
                ? "Your output will appear here."
                : "Paste your JSON here…"
            }
          />
        )}
      </div>
      <footer className="editor-pane-footer">
        <span>
          {value ? value.split("\n").length.toLocaleString() : 0} lines ·{" "}
          {new Blob([value]).size.toLocaleString()} B
        </span>
        <span>{children || (readOnly ? "Read only" : "JSON")}</span>
      </footer>
    </section>
  )
}
