"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BracesIcon,
  ChevronsUpDownIcon,
  FileUpIcon,
  Rows3Icon,
  SparklesIcon,
  Wand2Icon,
  WrapTextIcon,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

import { useJsonLens } from "./json-lens-provider"
import { WORKSPACE_NAV_GROUPS } from "./workspace-navigation"

export function JsonLensSidebar() {
  const pathname = usePathname()
  const { isMobile } = useSidebar()
  const {
    beautifyJson,
    columns,
    fileInputRef,
    handleFile,
    isPreview,
    loadSample,
    minifyJson,
    parseResult,
    rows,
    sourceSummary,
    totalRows,
  } = useJsonLens()
  const rowLabel = isPreview
    ? `${rows.length.toLocaleString()} / ${totalRows.toLocaleString()}`
    : rows.length.toLocaleString()
  const dataStatus = parseResult.error ? "Needs JSON" : sourceSummary

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="JSON Lens">
              <Link href="/json">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Rows3Icon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">JSON Lens</span>
                  <span className="truncate text-xs">Workspace</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Data</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <DropdownMenu>
                <SidebarMenuItem>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton tooltip="JSON input actions">
                      <BracesIcon />
                      <span>Input</span>
                      <ChevronsUpDownIcon className="ml-auto" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-56"
                    side={isMobile ? "bottom" : "right"}
                    align="start"
                    sideOffset={8}
                  >
                    <DropdownMenuLabel>Input actions</DropdownMenuLabel>
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        onSelect={() => fileInputRef.current?.click()}
                      >
                        <FileUpIcon />
                        Upload JSON
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={loadSample}>
                        <BracesIcon />
                        Load sample
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={beautifyJson}>
                        <Wand2Icon />
                        Beautify JSON
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={minifyJson}>
                        <WrapTextIcon />
                        Minify JSON
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </SidebarMenuItem>
              </DropdownMenu>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {WORKSPACE_NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = pathname === item.href

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.description}
                      >
                        <Link href={item.href}>
                          <Icon />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3 text-xs">
          <div className="flex items-center gap-2 font-medium text-sidebar-foreground">
            <SparklesIcon className="size-3.5" />
            Current JSON
          </div>
          <dl className="mt-3 grid gap-2 text-sidebar-foreground/70">
            <div className="flex items-center justify-between gap-3">
              <dt>Source</dt>
              <dd className="truncate text-sidebar-foreground">{dataStatus}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt>Rows</dt>
              <dd className="font-mono text-sidebar-foreground">{rowLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt>Columns</dt>
              <dd className="font-mono text-sidebar-foreground">
                {columns.length.toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </SidebarFooter>

      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept=".json,.jsonl,.ndjson,application/json,application/x-ndjson"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) handleFile(file)
          event.currentTarget.value = ""
        }}
      />
      <SidebarRail />
    </Sidebar>
  )
}
