import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import type { EncodingVariant } from "@/lib/file-conversion/types"

export function VariantSelect({
  value,
  onChange,
  auto = false
}: {
  value: EncodingVariant | "auto"
  onChange: (value: EncodingVariant | "auto") => void
  auto?: boolean
}) {
  return (
    <label className="tool-field text-xs font-medium">
      Encoding
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label="Base64 variant" className="w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {auto && (
              <SelectItem value="auto">Auto-detect transport</SelectItem>
            )}
            <SelectItem value="base64">Standard Base64</SelectItem>
            <SelectItem value="base64url">Base64URL</SelectItem>
            <SelectItem value="data-url">Base64 data URL</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </label>
  )
}
export function EncodingOptions({
  variant,
  onVariant,
  padding,
  onPadding,
  wrap,
  onWrap,
  mediaType,
  onMediaType
}: {
  variant: EncodingVariant
  onVariant: (variant: EncodingVariant) => void
  padding: boolean
  onPadding: (value: boolean) => void
  wrap: boolean
  onWrap: (value: boolean) => void
  mediaType: string
  onMediaType: (value: string) => void
}) {
  return (
    <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 text-xs font-medium">Output settings</legend>
      <div className="flex flex-wrap items-end gap-4">
        <VariantSelect
          value={variant}
          onChange={(value) => {
            if (value !== "auto") onVariant(value)
          }}
        />
        {variant !== "data-url" && (
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={padding}
              onChange={(event) => onPadding(event.target.checked)}
            />
            Include padding (=)
          </label>
        )}
        {variant === "base64" && (
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={wrap}
              onChange={(event) => onWrap(event.target.checked)}
            />
            Wrap at 76 characters (CRLF)
          </label>
        )}
      </div>
      {variant === "data-url" && (
        <div className="space-y-1.5">
          <label htmlFor="file-media-type" className="text-xs font-medium">
            Declared media type
          </label>
          <Input
            id="file-media-type"
            placeholder="Auto from file detection, then file metadata"
            value={mediaType}
            onChange={(event) => onMediaType(event.target.value)}
            className="max-w-md"
          />
          <p className="text-xs text-muted-foreground">
            Leave blank for automatic selection. An override changes the
            declaration, not the file bytes.
          </p>
        </div>
      )}
    </fieldset>
  )
}
