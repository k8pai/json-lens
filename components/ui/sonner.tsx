"use client"

import { useSyncExternalStore, type CSSProperties } from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

export function Toaster(props: ToasterProps) {
  const theme = useSyncExternalStore<"dark" | "light">(
    subscribeTheme,
    () =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => "dark"
  )
  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      closeButton
      visibleToasts={3}
      gap={8}
      duration={3000}
      icons={{
        success: <CircleCheckIcon className="size-4 text-emerald-500" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-500" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans text-xs",
          actionButton: "bg-primary text-primary-foreground",
        },
      }}
      {...props}
    />
  )
}
