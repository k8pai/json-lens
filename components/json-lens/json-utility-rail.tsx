"use client"

import type { ComponentType, ReactNode, SVGProps } from "react"
import {
  BracketsIcon,
  CaseSensitiveIcon,
  DatabaseIcon,
  FileCheck2Icon,
  ListTreeIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type JsonUtilityTool =
  | "source"
  | "navigate"
  | "convert"
  | "extract"
  | "validate"

type UtilityDefinition = {
  id: JsonUtilityTool
  label: string
  description: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

const JSON_UTILITIES: UtilityDefinition[] = [
  {
    id: "source",
    label: "Source",
    description: "Import, reset, snapshot, or restore the active JSON source.",
    icon: DatabaseIcon,
  },
  {
    id: "navigate",
    label: "Navigate",
    description: "Search the JSON tree and jump to an exact path.",
    icon: ListTreeIcon,
  },
  {
    id: "convert",
    label: "Convert fields",
    description: "Convert source field names and place the result in Comparison JSON.",
    icon: CaseSensitiveIcon,
  },
  {
    id: "extract",
    label: "Extract",
    description: "Extract exact fields or JSON paths from the active source.",
    icon: BracketsIcon,
  },
  {
    id: "validate",
    label: "Validate",
    description: "Validate strict JSON and review explicit repair suggestions.",
    icon: FileCheck2Icon,
  },
]

export function JsonUtilityRail({
  activeTool,
  panel,
  onToolChange,
}: {
  activeTool: JsonUtilityTool | null
  panel: ReactNode
  onToolChange: (tool: JsonUtilityTool | null) => void
}) {
  const activeDefinition = JSON_UTILITIES.find(
    (utility) => utility.id === activeTool
  )

  return (
    <>
      <aside
        aria-label="JSON utilities"
        className="flex h-fit w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg border bg-background p-1.5 shadow-sm lg:sticky lg:top-20 lg:flex-col"
      >
        {JSON_UTILITIES.map((utility) => {
          const Icon = utility.icon
          const active = utility.id === activeTool

          return (
            <Tooltip key={utility.id}>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant={active ? "secondary" : "ghost"}
                  size="icon-lg"
                  aria-label={utility.label}
                  aria-pressed={active}
                  title={utility.description}
                  onClick={() => onToolChange(active ? null : utility.id)}
                >
                  <Icon />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" sideOffset={8}>
                {utility.label}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </aside>

      <Sheet
        open={activeTool !== null}
        onOpenChange={(open) => {
          if (!open) onToolChange(null)
        }}
      >
        <SheetContent
          side="right"
          className="data-[side=right]:w-[calc(100%_-_1rem)] sm:data-[side=right]:max-w-2xl"
        >
          <SheetHeader className="border-b pr-12">
            <SheetTitle>{activeDefinition?.label ?? "JSON utility"}</SheetTitle>
            <SheetDescription>
              {activeDefinition?.description ?? "Additional JSON workspace tool."}
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-0">
            {panel}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
