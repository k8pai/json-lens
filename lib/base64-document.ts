export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024

/** Decode the transport separately from format validation so future viewers can reuse it. */
export function decodeBase64Document(value: string): Uint8Array<ArrayBuffer> {
  let encoded = value.trim()
  if (/^data:/i.test(encoded)) {
    const match = /^data:application\/pdf;base64,([\s\S]*)$/i.exec(encoded)
    if (!match) throw new Error("Use a PDF data URL beginning with data:application/pdf;base64,.")
    encoded = match[1]
  }
  encoded = encoded.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")
  if (!encoded) throw new Error("Add base64 content or choose a PDF file.")
  if (encoded.length > Math.ceil(MAX_DOCUMENT_BYTES / 3) * 4) {
    throw new Error("Choose a PDF smaller than 25 MiB.")
  }
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length % 4 === 1 ||
      (encoded.includes("=") && encoded.length % 4 !== 0)) {
    throw new Error("This base64 content is invalid. Check that the entire value was included.")
  }
  let binary: string
  try {
    binary = atob(encoded)
  } catch {
    throw new Error("This base64 content is invalid. Check that the entire value was included.")
  }
  if (binary.length > MAX_DOCUMENT_BYTES) throw new Error("Choose a PDF smaller than 25 MiB.")
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

export function validatePdf(bytes: Uint8Array): void {
  if (bytes.length > MAX_DOCUMENT_BYTES) throw new Error("Choose a PDF smaller than 25 MiB.")
  // Signature validation catches wrong formats; the browser viewer handles damaged PDFs.
  if (String.fromCharCode(...bytes.subarray(0, 5)) !== "%PDF-") {
    throw new Error("This content is not a PDF. Provide base64 encoded PDF bytes.")
  }
}

export function readBase64Query(search: string): string | null {
  // Read the raw value: URLSearchParams would turn unescaped base64 '+' into spaces.
  const values = search.replace(/^[?#]/, "").split("&").filter((entry) => entry.split("=", 1)[0] === "base64")
  if (!values.length) return null
  if (values.length > 1) throw new Error("Provide only one base64 parameter.")
  try {
    return decodeURIComponent(values[0].slice(values[0].indexOf("=") + 1))
  } catch {
    throw new Error("The base64 parameter has invalid URL encoding.")
  }
}
