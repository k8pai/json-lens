"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

const DraftContext = createContext<{
  drafts: Record<string, string>
  setDraft: (format: string, value: string) => void
} | null>(null)

/** Drafts survive route switches in memory, without overwriting the shared JSON source. */
export function ConversionDrafts({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  return (
    <DraftContext.Provider
      value={{
        drafts,
        setDraft: (format, value) =>
          setDrafts((current) => ({ ...current, [format]: value }))
      }}
    >
      {children}
    </DraftContext.Provider>
  )
}
export function useConversionDrafts() {
  const context = useContext(DraftContext)
  if (!context) throw new Error("Conversion drafts require ConversionDrafts.")
  return context
}
