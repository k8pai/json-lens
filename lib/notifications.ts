"use client"

import { toast } from "sonner"

export type NotificationOptions = {
  tone?: "success" | "error" | "info"
  id?: string
  action?: { label: string; onClick: () => void }
}

/** Stable IDs replace repeated messages; legacy callers remain neutral, never falsely successful. */
export function notify(message: string, options: NotificationOptions = {}) {
  const data = {
    id: options.id ?? message,
    action: options.action,
    duration: options.action ? 8000 : options.tone === "error" ? 6000 : 3000,
  }
  if (options.tone === "success") toast.success(message, data)
  else if (options.tone === "error") toast.error(message, data)
  else if (options.tone === "info") toast.info(message, data)
  else toast(message, data)
}
