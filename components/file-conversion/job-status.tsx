export function JobStatus({
  pending,
  progress,
  label,
  error
}: {
  pending: boolean
  progress: number
  label: string
  error?: string
}) {
  return (
    <div className="space-y-2">
      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <p role="status" className="text-xs text-muted-foreground">
        {label}
      </p>
      {pending && (
        <progress
          aria-label="File conversion progress"
          max={1}
          value={progress}
          className="h-2 w-full accent-primary"
        />
      )}
    </div>
  )
}
