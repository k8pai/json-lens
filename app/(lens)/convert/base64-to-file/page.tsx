import { FileDecoder } from "@/components/file-conversion/file-decoder"
export default async function Base64ToFilePage({
  searchParams
}: {
  searchParams: Promise<{ source?: string }>
}) {
  const { source } = await searchParams
  return <FileDecoder legacySource={source} />
}
