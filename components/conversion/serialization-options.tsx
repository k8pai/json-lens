import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import type { FormatAdapter } from "@/lib/conversion/types"

/** Controls come from the destination adapter, keeping format rules out of the page. */
export function SerializationOptions({
  format,
  value,
  onChange
}: {
  format: FormatAdapter
  value: Record<string, string>
  onChange: (value: Record<string, string>) => void
}) {
  if (!format.serializationOptions?.length) return null
  return (
    <fieldset className="mx-4 mt-3 space-y-3 rounded-md border p-3">
      <legend className="px-1 text-xs font-medium">
        {format.label} output options
      </legend>
      {format.serializationOptions.map((option) => {
        const id = `conversion-option-${option.id}`
        return (
          <div key={option.id} className="space-y-1.5">
            <label htmlFor={id} className="text-xs font-medium">
              {option.label}
            </label>
            {option.choices ? (
              <Select
                value={value[option.id] ?? option.defaultValue}
                onValueChange={(selected) =>
                  onChange({ ...value, [option.id]: selected })
                }
              >
                <SelectTrigger
                  id={id}
                  aria-describedby={`${id}-help`}
                  className="w-full max-w-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {option.choices.map((choice) => (
                      <SelectItem key={choice.value} value={choice.value}>
                        {choice.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={id}
                value={value[option.id] ?? option.defaultValue}
                aria-describedby={`${id}-help`}
                onChange={(event) =>
                  onChange({ ...value, [option.id]: event.target.value })
                }
                className="max-w-xs"
              />
            )}
            <p
              id={`${id}-help`}
              className="text-xs leading-5 text-muted-foreground"
            >
              {option.description}
            </p>
          </div>
        )
      })}
    </fieldset>
  )
}
