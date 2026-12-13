"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BracesIcon,
  ChevronsUpDownIcon,
  FileUpIcon,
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
import { ThemeToggle } from "./workspace-controls"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { WORKSPACE_NAV_GROUPS } from "./workspace-navigation"

export function JsonLensSidebar() {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const { beautifyJson, fileInputRef, handleFile, loadSample, minifyJson } =
    useJsonLens()

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="h-12 justify-center border-b p-2">
        <div className="flex items-center">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="DevTools · JSON">
                <Link href="/formatter">
                  <div className="flex aspect-square size-6 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <BracesIcon className="size-4" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="flex items-center gap-2 truncate font-semibold">DevTools <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground">JSON</span></span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        {WORKSPACE_NAV_GROUPS.map((group, index) => (
          <SidebarGroup key={group.label}>
            {index >= 2 ? (
              <details
                key={`${group.label}:${pathname}`}
                open={group.items.some((item) => item.href === pathname)}
              >
                <summary className="cursor-pointer rounded px-2 py-1 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                  {group.label}
                </summary>
                <SidebarMenu className="mt-1">
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={item.description}
                      >
                        <Link
                          href={item.href}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          onClick={() => {
                            if (isMobile) setOpenMobile(false)
                          }}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </details>
            ) : (
              <>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      const Icon = item.icon
                      const active = pathname === item.href || (item.href === "/convert" && pathname.startsWith("/convert/"))

                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            asChild
                            isActive={active}
                            tooltip={item.description}
                          >
                            <Link
                              href={item.href}
                              aria-current={active ? "page" : undefined}
                              onClick={() => {
                                if (isMobile) setOpenMobile(false)
                              }}
                            >
                              <Icon />
                              <span>{item.label}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </>
            )}
          </SidebarGroup>
        ))}
      </SidebarContent>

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

      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <ThemeToggle label />
        <p className="px-2 py-1 text-[11px] text-muted-foreground">
          JSON Lens · Local workspace
        </p>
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
