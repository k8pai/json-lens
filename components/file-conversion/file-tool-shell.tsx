import Link from "next/link"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

export function FileToolShell({
  mode,
  children
}: {
  mode: "encode" | "decode"
  children: ReactNode
}) {
  return (
    <section className="tool-page mx-auto w-full max-w-6xl">
      <Link
        href="/convert"
        className="text-xs text-muted-foreground hover:underline"
      >
        ← All converters
      </Link>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "encode" ? "File to Base64" : "Base64 to File"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {mode === "encode"
            ? "Encode any file without changing its bytes. Choose standard, URL-safe, or data URL output."
            : "Decode, identify, preview, and download the original bytes. No automatic format conversion."}
        </p>
      </div>
      <nav aria-label="File conversion tools" className="flex flex-wrap gap-2">
        <Button variant={mode === "encode" ? "secondary" : "ghost"} asChild>
          <Link
            href="/convert/file-to-base64"
            aria-current={mode === "encode" ? "page" : undefined}
          >
            File → Base64
          </Link>
        </Button>
        <Button variant={mode === "decode" ? "secondary" : "ghost"} asChild>
          <Link
            href="/convert/base64-to-file"
            aria-current={mode === "decode" ? "page" : undefined}
          >
            Base64 → File
          </Link>
        </Button>
      </nav>
      {children}
    </section>
  )
}
