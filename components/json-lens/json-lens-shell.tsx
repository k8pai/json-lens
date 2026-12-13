"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { ChevronRightIcon, FileJsonIcon, ShieldCheckIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { JsonLensSidebar } from "./json-lens-sidebar"
import { useJsonLens } from "./json-lens-provider"
import { WorkspaceControls } from "./workspace-controls"
import { findWorkspaceNavItem } from "./workspace-navigation"

export function JsonLensShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const active = findWorkspaceNavItem(pathname)
  const lens = useJsonLens()
  const isPdf = pathname === "/pdf"
  const isConversion = pathname === "/convert" || pathname.startsWith("/convert/")
  const isJsonTool = !isPdf && !isConversion
  const primaryTool = isConversion || [
    "/json",
    "/formatter",
    "/validator",
    "/transform",
    "/schema",
    "/typescript",
    "/table",
    "/pdf",
  ].includes(pathname)

  return (
    <TooltipProvider>
      {/* Route pages share source state; PDF content remains private to its viewer. */}
      <SidebarProvider
        className="lens-app min-h-svh bg-background text-foreground"
        style={{ "--sidebar-width": "14rem" } as CSSProperties}
        onDragOver={(event) => {
          if (isJsonTool) event.preventDefault()
        }}
        onDrop={(event) => {
          if (!isJsonTool) return
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file) lens.handleFile(file)
        }}
      >
        <JsonLensSidebar />
        <SidebarInset className="min-w-0 bg-background">
          <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-4">
            <SidebarTrigger className="md:hidden" />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-xs"
            >
              <span className="hidden text-muted-foreground sm:inline">
                DevTools
              </span>
              <ChevronRightIcon className="hidden size-3 text-muted-foreground sm:block" />
              {isConversion ? (
                <Link
                  href="/convert"
                  className="shrink-0 rounded-sm text-muted-foreground transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Conversions
                </Link>
              ) : (
                <span className="hidden text-muted-foreground sm:inline">
                  {isPdf ? "Documents" : "JSON"}
                </span>
              )}
              <ChevronRightIcon
                aria-hidden="true"
                className={isConversion
                  ? "size-3 shrink-0 text-muted-foreground"
                  : "hidden size-3 text-muted-foreground sm:block"}
              />
              <span aria-current="page" className="truncate font-medium">
                {active.label}
              </span>
            </nav>
            {isJsonTool && (
              <div className="ml-5 hidden min-w-0 items-center gap-2 text-xs text-muted-foreground lg:flex">
                <FileJsonIcon className="size-3.5 shrink-0" />
                <span className="max-w-48 truncate">
                  {lens.sourceMetadata.fileName || lens.sourceMetadata.label}
                </span>
              </div>
            )}
            <WorkspaceControls isPdf={!isJsonTool} />
          </header>
          <main id="workspace" className="flex min-w-0 flex-1 flex-col">
            {!primaryTool && (
              <div className="border-b px-4 py-4">
                <h1 className="text-lg font-semibold">{active.label}</h1>
                <p className="mt-1 text-xs text-muted-foreground">
                  {active.description}
                </p>
              </div>
            )}
            <h1 className={primaryTool && !isConversion ? "sr-only" : "hidden"}>
              {active.label}
            </h1>
            {isJsonTool && lens.largeInputWarning && (
              <div
                role="status"
                className="m-4 rounded-md border border-primary/30 bg-primary/5 p-3 text-xs"
              >
                {lens.isProcessing
                  ? lens.processingProgressLabel
                  : lens.largeInputWarning}
              </div>
            )}
            {isJsonTool &&
              !["/formatter", "/validator", "/table", "/schema", "/typescript", "/developer", "/export"].includes(pathname) &&
              lens.parseResult.error && (
                <p
                  role="alert"
                  className="border-b border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive"
                >
                  {lens.parseResult.error}
                </p>
              )}
            <div
              className="lens-workspace min-w-0 flex-1"
              data-workspace={pathname.slice(1)}
            >
              {children}
            </div>
          </main>
          {isJsonTool && (
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheckIcon className="size-3 text-emerald-500" />
                JSON processed in your browser
              </span>
              <span>
                {lens.inputSizeLabel} ·{" "}
                {lens.isSourceCurrent
                  ? `${lens.jsonStats?.keys.toLocaleString() ?? 0} keys · Depth ${lens.jsonStats?.maxDepth ?? 0}`
                  : "Processing…"}
              </span>
            </footer>
          )}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
