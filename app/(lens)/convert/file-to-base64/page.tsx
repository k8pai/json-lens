import { FileEncoder } from "@/components/file-conversion/file-encoder"
export default async function FileToBase64Page({
  searchParams
}: {
  searchParams: Promise<{ source?: string; encoding?: string }>
}) {
  const { source, encoding } = await searchParams
  return <FileEncoder legacySource={source} initialVariant={encoding} />
}
