import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A single-selection filter shared by the source and destination format rows. */
export function FormatFilterRow({
  label,
  value,
  formats,
  onChange
}: {
  label: "From" | "To"
  value: string
  formats: readonly { id: string; label: string }[]
  onChange: (value: string) => void
}) {
  const source = label === "From"
  return (
    <div
      role="group"
      aria-label={`${label} format`}
      className="flex min-w-0 items-center gap-3"
    >
      <span
        className={cn(
          "w-10 shrink-0 text-xs font-medium",
          source
            ? "text-orange-700 dark:text-orange-300"
            : "text-green-700 dark:text-green-300"
        )}
      >
        {label}
      </span>
      <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {formats.map((format) => {
          const selected = value === format.id
          return (
            <Button
              key={format.id}
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`${label} ${format.label}`}
              aria-pressed={selected}
              title={
                selected
                  ? "Click again or press Escape to reset this filter"
                  : `Filter ${label.toLowerCase()} ${format.label}`
              }
              onClick={(event) => {
                // Keep rapid click sequences cleared; do not reselect on a third click.
                onChange(event.detail > 1 ? "" : format.id)
              }}
              onKeyDown={(event) => {
                if (selected && event.key === "Escape") {
                  event.preventDefault()
                  onChange("")
                }
              }}
              className={cn(
                "!rounded-full touch-manipulation bg-muted/50 px-4 text-xs text-muted-foreground transition-colors duration-100 motion-reduce:transition-none",
                selected &&
                  (source
                    ? "border-orange-300 bg-orange-50 text-orange-950 hover:bg-orange-100 hover:text-orange-950 dark:border-orange-800 dark:bg-orange-950/50 dark:text-orange-200 dark:hover:bg-orange-950 dark:hover:text-orange-100"
                    : "border-green-300 bg-green-50 text-green-950 hover:bg-green-100 hover:text-green-950 dark:border-green-800 dark:bg-green-950/50 dark:text-green-200 dark:hover:bg-green-950 dark:hover:text-green-100")
              )}
            >
              {format.label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
