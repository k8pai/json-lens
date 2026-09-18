"use client"

import { usePathname } from "next/navigation"
import {
  BracesIcon,
  SparklesIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

import { JsonLensSidebar } from "./json-lens-sidebar"
import { useJsonLens } from "./json-lens-provider"
import { Metric } from "./shared"
import { findWorkspaceNavItem } from "./workspace-navigation"

export function JsonLensShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const activeItem = findWorkspaceNavItem(pathname)
  const {
    columns,
    handleFile,
    jsonStats,
    largeInputWarning,
    parseResult,
    rows,
    sourceSummary,
    toast,
    isProcessing,
    inputSizeLabel,
    largeDataMode,
    isPreview,
    processingProgressLabel,
    totalRows,
  } = useJsonLens()

  return (
    <TooltipProvider>
      {/* App shell pattern: route-level purpose pages share one provider-backed workspace. */}
      <SidebarProvider
        className="min-h-screen bg-muted/35 text-foreground"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file) handleFile(file)
        }}
      >
        <JsonLensSidebar />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-1 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden sm:flex">
                  <span className="flex items-center gap-2">
                    <SparklesIcon className="size-4 text-primary" />
                    JSON Lens
                  </span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{activeItem.label}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="ml-auto hidden min-w-0 items-center gap-2 text-xs text-muted-foreground md:flex">
              <BracesIcon className="size-4 shrink-0" />
              <span className="max-w-[22rem] truncate">
                {parseResult.error ? "Needs JSON" : sourceSummary}
              </span>
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-4 py-4 sm:px-6 lg:px-8">
            <section className="pb-4">
              <p className="text-sm text-muted-foreground">
                {activeItem.description}
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                {activeItem.label}
              </h1>
            </section>

            {pathname !== "/json" ? (
              <section className="grid gap-3 border-y py-4 sm:grid-cols-2 lg:grid-cols-5">
                <Metric
                  label="Source"
                  value={parseResult.error ? "Needs JSON" : sourceSummary}
                />
                <Metric
                  label="Rows"
                  value={
                    isPreview
                      ? `${rows.length.toLocaleString()} / ${totalRows.toLocaleString()}`
                      : rows.length.toLocaleString()
                  }
                />
                <Metric
                  label="Columns"
                  value={columns.length.toLocaleString()}
                />
                <Metric
                  label="Keys"
                  value={jsonStats?.keys.toLocaleString() ?? "0"}
                />
                <Metric
                  label="Depth"
                  value={jsonStats?.maxDepth.toLocaleString() ?? "0"}
                />
              </section>
            ) : null}

            {parseResult.error ? (
              <Card className="mt-4 border-destructive/30 bg-destructive/5">
                <CardContent>
                  <h2 className="font-semibold text-destructive">
                    JSON needs a quick fix
                  </h2>
                  <p className="mt-1 text-sm text-destructive/90">
                    {parseResult.error}
                  </p>
                  {parseResult.line && parseResult.column ? (
                    <p className="mt-2 font-mono text-xs text-destructive/80">
                      Line {parseResult.line}, column {parseResult.column}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            <div className="min-h-0 flex-1 py-5">
              {largeInputWarning ? (
                <Card className="mb-5 border-primary/20 bg-primary/5">
                  <CardContent>
                    <h2 className="font-semibold">
                      {largeDataMode && isProcessing
                        ? "Processing JSON in the background"
                        : "Large JSON loaded"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {largeDataMode && isProcessing
                        ? `${processingProgressLabel}. Input size is ${inputSizeLabel}. The current table stays usable while parsing finishes.`
                        : largeInputWarning}
                    </p>
                  </CardContent>
                </Card>
              ) : null}

              <div className="min-w-0">{children}</div>
            </div>
          </div>
        </SidebarInset>

        {toast ? (
          <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg border bg-foreground px-4 py-2 text-sm font-medium text-background shadow-lg">
            {toast}
          </div>
        ) : null}
      </SidebarProvider>
    </TooltipProvider>
  )
}
