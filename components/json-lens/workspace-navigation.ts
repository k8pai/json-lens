import {
  BarChart3Icon,
  BracesIcon,
  Code2Icon,
  DownloadIcon,
  FileCode2Icon,
  FileTextIcon,
  FlaskConicalIcon,
  GaugeIcon,
  GitCompareArrowsIcon,
  GitMergeIcon,
  Rows3Icon,
  ShieldCheckIcon,
  Wand2Icon,
} from "lucide-react"
import type { ComponentType, SVGProps } from "react"
import { getConversion } from "@/lib/conversion/registry"

export type WorkspaceNavItem = {
  href: string
  label: string
  description: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}
export type WorkspaceNavGroup = { label: string; items: WorkspaceNavItem[] }
export const WORKSPACE_NAV_GROUPS: WorkspaceNavGroup[] = [
  {
    label: "JSON Module",
    items: [
      {
        href: "/convert",
        label: "Convert formats",
        description: "Browse format converters with side-by-side previews.",
        icon: GitCompareArrowsIcon,
      },
      {
        href: "/formatter",
        label: "Format",
        description: "Format, minify, and inspect JSON.",
        icon: BracesIcon,
      },
      {
        href: "/validator",
        label: "Validate",
        description: "Validate JSON and review syntax repairs.",
        icon: ShieldCheckIcon,
      },
      {
        href: "/table",
        label: "Query / Explore",
        description: "Search, filter, and explore JSON tables.",
        icon: Rows3Icon,
      },
      {
        href: "/transform",
        label: "Transform",
        description: "Preview and apply JSON transformations.",
        icon: Wand2Icon,
      },
      {
        href: "/json",
        label: "Compare",
        description: "Compare two JSON documents.",
        icon: GitCompareArrowsIcon,
      },
      {
        href: "/schema",
        label: "Schema",
        description: "Generate JSON Schema, Zod, and OpenAPI.",
        icon: FileCode2Icon,
      },
      {
        href: "/developer",
        label: "Developer",
        description: "Generate integration snippets and fixtures.",
        icon: Code2Icon,
      },
      {
        href: "/export",
        label: "Export",
        description: "Download data and generated contracts.",
        icon: DownloadIcon,
      },
    ],
  },
  {
    label: "Documents",
    items: [
      {
        href: "/pdf",
        label: "PDF Viewer",
        description: "View base64 PDFs and local files.",
        icon: FileTextIcon,
      },
    ],
  },
  {
    label: "More JSON tools",
    items: [
      {
        href: "/typescript",
        label: "TypeScript",
        description: "Generate interfaces from the active source.",
        icon: FileCode2Icon,
      },
      {
        href: "/diff",
        label: "Patch & Merge",
        description: "Generate patches and merge JSON documents.",
        icon: GitMergeIcon,
      },
      {
        href: "/insights",
        label: "Insights",
        description: "Inspect missing values and frequencies.",
        icon: BarChart3Icon,
      },
    ],
  },
  {
    label: "Quality",
    items: [
      {
        href: "/performance",
        label: "Performance",
        description: "Inspect large-data strategy and fixtures.",
        icon: GaugeIcon,
      },
      {
        href: "/verification",
        label: "Verify",
        description: "Review development verification gates.",
        icon: FlaskConicalIcon,
      },
    ],
  },
]
export const WORKSPACE_NAV_ITEMS = WORKSPACE_NAV_GROUPS.flatMap(
  (group) => group.items
)
export function findWorkspaceNavItem(pathname: string) {
  if (pathname.startsWith("/convert/")) {
    if(pathname==="/convert/file-to-base64"||pathname==="/convert/base64-to-file")return {href:pathname,label:pathname.endsWith("file-to-base64")?"File to Base64":"Base64 to File",description:"Encode and inspect files locally.",icon:GitCompareArrowsIcon}
    const conversion = getConversion(pathname.slice("/convert/".length))
    return { href: pathname, label: conversion?.title ?? "Converter", description: "Convert structured data locally.", icon: GitCompareArrowsIcon }
  }
  return (
    WORKSPACE_NAV_ITEMS.find((item) => item.href === pathname) ??
    WORKSPACE_NAV_ITEMS[0]
  )
}
