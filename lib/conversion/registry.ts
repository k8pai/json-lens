import { formats } from "./formats.generated"

const byId = new Map(formats.map((format) => [format.id, format]))
if (byId.size !== formats.length) throw new Error("Format IDs must be unique.")
for (const format of formats) {
  if (!/^[a-z][a-z0-9-]*$/.test(format.id))
    throw new Error(`Invalid format ID: ${format.id}`)
}
export { formats }
export function getFormat(id: string) {
  return byId.get(id)
}
export function getConversions() {
  return formats.flatMap((from) =>
    formats
      .filter((to) => to.id !== from.id)
      .map((to) => ({
        from,
        to,
        slug: `${from.id}-to-${to.id}`,
        title: `${from.label} to ${to.label}`,
        href: `/convert/${from.id}-to-${to.id}`
      }))
  )
}
export function getConversion(slug: string) {
  return getConversions().find((conversion) => conversion.slug === slug)
}

export function getDashboardConversions() {
  const structured = getConversions().filter(
    ({ from, to }) => from.kind !== "encoding" && to.kind !== "encoding"
  )
  return [
    {
      slug: "file-to-base64",
      title: "File to Base64",
      href: "/convert/file-to-base64",
      from: { id: "file", label: "File" },
      to: { id: "base64", label: "Base64" }
    },
    {
      slug: "base64-to-file",
      title: "Base64 to File",
      href: "/convert/base64-to-file",
      from: { id: "base64", label: "Base64" },
      to: { id: "file", label: "File" }
    },
    ...structured
  ]
}
export function getFileToolRedirect(slug: string) {
  const conversion = getConversion(slug)
  if (!conversion) return undefined
  if (conversion.from.kind === "encoding")
    return `/convert/base64-to-file?source=${conversion.from.id}`
  if (conversion.to.kind === "encoding")
    return `/convert/file-to-base64?source=${conversion.from.id}&encoding=${conversion.to.id}`
  return undefined
}
