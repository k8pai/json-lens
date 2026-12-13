import { notFound, redirect } from "next/navigation"
import { ConversionWorkspace } from "@/components/conversion/conversion-workspace"
import {
  getConversion,
  getConversions,
  getFileToolRedirect
} from "@/lib/conversion/registry"

export function generateStaticParams() {
  return getConversions().map(({ slug }) => ({ conversion: slug }))
}
export default async function ConverterPage({
  params
}: {
  params: Promise<{ conversion: string }>
}) {
  const { conversion } = await params
  if (!getConversion(conversion)) notFound()
  const fileTool = getFileToolRedirect(conversion)
  if (fileTool) redirect(fileTool)
  return <ConversionWorkspace key={conversion} slug={conversion} />
}
