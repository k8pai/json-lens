"use client"
import { createContext, useContext, useState, type ReactNode } from "react"

const Context = createContext<{
  file: File | null
  setFile: (file: File | null) => void
} | null>(null)
/** In-memory handoff between the two file tools; no file bytes enter URLs or storage. */
export function FileTransferProvider({ children }: { children: ReactNode }) {
  const [file, setFile] = useState<File | null>(null)
  return (
    <Context.Provider value={{ file, setFile }}>{children}</Context.Provider>
  )
}
export function useFileTransfer() {
  const value = useContext(Context)
  if (!value) throw new Error("File tools require FileTransferProvider")
  return value
}
