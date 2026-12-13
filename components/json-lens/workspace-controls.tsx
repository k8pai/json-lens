"use client"

import { useEffect, useState } from "react"
import { KeyboardIcon, MoonIcon, Settings2Icon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useJsonLens } from "./json-lens-provider"
import { SourceManagementPanel } from "./source-management-panel"

export function ThemeToggle({ label = false }: { label?: boolean }) {
  useEffect(() => {
    try {
      document.documentElement.classList.toggle(
        "dark",
        localStorage.getItem("json-lens-theme") !== "light"
      )
    } catch {
      /* A blocked storage area must not prevent switching themes. */
    }
  }, [])
  return (
    <Button
      variant="ghost"
      size={label ? "default" : "icon-sm"}
      className={
        label
          ? "w-full justify-start text-muted-foreground"
          : "border bg-card text-muted-foreground"
      }
      title="Toggle light / dark theme"
      aria-label="Toggle light / dark theme"
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark")
        try {
          localStorage.setItem("json-lens-theme", dark ? "dark" : "light")
        } catch {
          /* Theme still works without persistence. */
        }
      }}
    >
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
      {label && <span>Appearance</span>}
    </Button>
  )
}

export function WorkspaceControls({ isPdf }: { isPdf: boolean }) {
  const lens = useJsonLens()
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  useEffect(() => {
    function openShortcuts(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        event.key === "?" &&
        !target?.closest('input,textarea,[contenteditable="true"]')
      ) {
        event.preventDefault()
        setShortcutsOpen(true)
      }
    }
    window.addEventListener("keydown", openShortcuts)
    return () => window.removeEventListener("keydown", openShortcuts)
  }, [])
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <Sheet open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" title="Keyboard shortcuts">
            <KeyboardIcon />
            <span className="hidden sm:inline">Shortcuts</span>
            <kbd className="hidden rounded bg-muted px-1 text-[10px] sm:inline">
              ?
            </kbd>
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Keyboard shortcuts</SheetTitle>
            <SheetDescription>
              Use Ctrl on Windows / Linux and ⌘ on macOS.
            </SheetDescription>
          </SheetHeader>
          <dl className="grid gap-4 p-4 text-sm">
            <Shortcut label="Show shortcuts" keys="?" />
            <Shortcut label="Toggle sidebar" keys="Ctrl / ⌘ B" />
            <Shortcut label="Undo in editor" keys="Ctrl / ⌘ Z" />
            <Shortcut label="Find in browser" keys="Ctrl / ⌘ F" />
            <Shortcut label="Format JSON (Formatter)" keys="Ctrl / ⌘ Enter" />
          </dl>
        </SheetContent>
      </Sheet>
      <ThemeToggle />
      {!isPdf && (
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Source and editor preferences"
              aria-label="Source and editor preferences"
            >
              <Settings2Icon />
            </Button>
          </SheetTrigger>
          <SheetContent className="overflow-y-auto sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>Workspace preferences</SheetTitle>
              <SheetDescription>
                Your JSON source is shared between tools.
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-5 p-4">
              <label className="flex items-center justify-between gap-3 text-sm">
                Indentation
                <select
                  className="rounded border bg-muted p-2"
                  value={lens.indentationWidth}
                  onChange={(e) =>
                    lens.setIndentationWidth(Number(e.target.value))
                  }
                >
                  {[2, 4, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} spaces
                    </option>
                  ))}
                </select>
              </label>
              <SourceManagementPanel />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
function Shortcut({ label, keys }: { label: string; keys: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt>{label}</dt>
      <dd>
        <kbd className="rounded border bg-muted px-2 py-1 text-xs">{keys}</kbd>
      </dd>
    </div>
  )
}
