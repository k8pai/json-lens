"use client"

import {
  Children,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

/** One responsive splitter shared by JSON tools; keyboard and pointer use the same bounds. */
export function WorkbenchSplit({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const panels = Children.toArray(children)
  const root = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(50)
  const clamp = (value: number) => Math.min(70, Math.max(30, value))
  return (
    <div
      ref={root}
      className={cn("editor-grid editor-split", className)}
      style={{ "--split-left": `calc(${left}% - 3px)` } as CSSProperties}
    >
      {panels[0]}
      <div
        role="separator"
        tabIndex={0}
        aria-label="Resize input and output panels"
        aria-orientation="vertical"
        aria-valuenow={Math.round(left)}
        aria-valuemin={30}
        aria-valuemax={70}
        className="editor-split-handle"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault()
            setLeft((value) =>
              clamp(value + (event.key === "ArrowLeft" ? -2 : 2))
            )
          }
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            setLeft(event.key === "Home" ? 30 : 70)
          }
        }}
        onDoubleClick={() => setLeft(50)}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          event.preventDefault()
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          const rect = root.current?.getBoundingClientRect()
          if (rect?.width)
            setLeft(clamp(((event.clientX - rect.left) / rect.width) * 100))
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId)
        }}
      />
      {panels[1]}
    </div>
  )
}
