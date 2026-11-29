import {
  BarChart3Icon,
  Code2Icon,
  DownloadIcon,
  FileCode2Icon,
  FileTextIcon,
  FlaskConicalIcon,
  GaugeIcon,
  GitCompareArrowsIcon,
  GitMergeIcon,
  Rows3Icon,
  Wand2Icon,
} from "lucide-react"
import type { ComponentType, SVGProps } from "react"

export type WorkspaceNavItem = {
  href: string
  label: string
  description: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

export type WorkspaceNavGroup = {
  label: string
  items: WorkspaceNavItem[]
}

export const WORKSPACE_NAV_GROUPS: WorkspaceNavGroup[] = [
  {
    label: "Documents",
    items: [{ href: "/pdf", label: "PDF Viewer", description: "View base64 PDFs and local PDF files.", icon: FileTextIcon }],
  },
  {
    label: "Explore",
    items: [
      {
        href: "/json",
        label: "Diff",
        description: "Compare two JSON documents and inspect exact changes.",
        icon: GitCompareArrowsIcon,
      },
      {
        href: "/table",
        label: "Table",
        description: "Search, filter, sort, and inspect rows.",
        icon: Rows3Icon,
      },
      {
        href: "/insights",
        label: "Insights",
        description: "Review frequencies, missing values, and warnings.",
        icon: BarChart3Icon,
      },
    ],
  },
  {
    label: "Shape",
    items: [
      {
        href: "/transform",
        label: "Transform",
        description: "Preview shape, key, and value transformations.",
        icon: Wand2Icon,
      },
      {
        href: "/diff",
        label: "Patch & Merge",
        description: "Generate JSON Patch and run three-way merges.",
        icon: GitMergeIcon,
      },
      {
        href: "/schema",
        label: "Schema",
        description: "Generate JSON Schema, Zod, and contracts.",
        icon: FileCode2Icon,
      },
    ],
  },
  {
    label: "Build",
    items: [
      {
        href: "/typescript",
        label: "TypeScript",
        description: "Generate interfaces from the current data.",
        icon: FileCode2Icon,
      },
      {
        href: "/developer",
        label: "Developer",
        description: "Generate API snippets, fixtures, and assertions.",
        icon: Code2Icon,
      },
      {
        href: "/export",
        label: "Export",
        description: "Download CSV, JSON, and TypeScript outputs.",
        icon: DownloadIcon,
      },
    ],
  },
  {
    label: "Quality",
    items: [
      {
        href: "/performance",
        label: "Performance",
        description: "Inspect worker strategy and stress fixtures.",
        icon: GaugeIcon,
      },
      {
        href: "/verification",
        label: "Verify",
        description: "Review test, build, and workflow gates.",
        icon: FlaskConicalIcon,
      },
    ],
  },
]

export const WORKSPACE_NAV_ITEMS = WORKSPACE_NAV_GROUPS.flatMap(
  (group) => group.items
)

export function findWorkspaceNavItem(pathname: string) {
  return (
    WORKSPACE_NAV_ITEMS.find((item) => item.href === pathname) ??
    WORKSPACE_NAV_ITEMS.find((item) => item.href === "/json")!
  )
}
