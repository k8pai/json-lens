import { Textarea } from "@/components/ui/textarea"

export function ConversionEditor({
  label,
  value,
  onChange,
  readOnly = false,
  placeholder,
  invalid = false
}: {
  label: string
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  placeholder: string
  invalid?: boolean
}) {
  return (
    <section
      className="editor-pane min-h-0 overflow-hidden max-md:h-[28rem] max-md:max-h-[65svh]"
      aria-label={label}
    >
      <header className="editor-pane-header shrink-0">
        <h2>{label}</h2>
        <span className="text-xs text-muted-foreground">
          {readOnly ? "Read only" : "Editable"}
        </span>
      </header>
      <Textarea
        aria-label={`${label} editor`}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        readOnly={readOnly}
        aria-invalid={invalid}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        placeholder={placeholder}
        className="h-0 min-h-0 flex-1 resize-none overflow-auto field-sizing-fixed rounded-none border-0 bg-[var(--editor-background)] p-4 font-mono text-xs leading-6 shadow-none focus-visible:ring-inset dark:bg-[var(--editor-background)]"
      />
      <footer className="editor-pane-footer shrink-0">
        <span>{value ? value.split("\n").length : 0} lines</span>
        <span>
          {new TextEncoder().encode(value).byteLength.toLocaleString()} B
        </span>
      </footer>
    </section>
  )
}
