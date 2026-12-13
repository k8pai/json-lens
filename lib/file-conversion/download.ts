/** Download through an attachment URL, without navigating to untrusted content. */
export function downloadFileContent(
  content: BlobPart,
  name: string,
  type = "application/octet-stream"
) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
