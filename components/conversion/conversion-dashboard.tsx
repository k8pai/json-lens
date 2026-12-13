"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRightIcon, SearchIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { getDashboardConversions, formats } from "@/lib/conversion/registry"
import { FormatFilterRow } from "./format-filter-row"

const cards = getDashboardConversions()
const filterFormats = [
  { id: "file", label: "File" },
  { id: "base64", label: "Base64" },
  ...formats.filter((format) => format.kind !== "encoding")
]

export function ConversionDashboard() {
  const [query, setQuery] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const visible = cards.filter(
    (card) =>
      card.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!from || card.from.id === from) &&
      (!to || card.to.id === to)
  )
  return (
    <section className="tool-page mx-auto w-full max-w-6xl">
      <div className="space-y-3">
        <p className="text-xs font-medium text-primary">Format conversions</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Convert your data
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Choose a format pair to get started. Everything runs in your browser.
        </p>
        <p className="text-xs text-muted-foreground">
          Two file/Base64 tools · {cards.length - 2} text converters · Files up
          to 25 MiB
        </p>
      </div>
      <div className="min-w-0 space-y-3">
        <div className="relative max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Find a converter"
            placeholder="Find a converter…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
        <div className="min-w-0 space-y-1">
          <FormatFilterRow
            label="From"
            value={from}
            formats={filterFormats}
            onChange={(id) => setFrom((current) => (current === id ? "" : id))}
          />
          <FormatFilterRow
            label="To"
            value={to}
            formats={filterFormats}
            onChange={(id) => setTo((current) => (current === id ? "" : id))}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-xs text-muted-foreground"
          >
            {visible.length} of {cards.length} converters
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((card) => (
          <Link
            key={card.slug}
            href={card.href}
            className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Open ${card.title} converter`}
          >
            <Card className="h-full py-0 transition-colors group-hover:border-primary/50 group-hover:bg-accent/20">
              <CardHeader className="px-5 py-5">
                <CardTitle className="flex items-center justify-center gap-3 text-sm">
                  <span>{card.from.label}</span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                  />
                  <span>{card.to.label}</span>
                </CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
      {!visible.length && (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No converters match these filters. Choose different formats or clear
          the filters.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Need to rename keys, reshape arrays, or normalize values?{" "}
        <Link href="/transform" className="underline underline-offset-4">
          Open JSON transformations
        </Link>
        .
      </p>
    </section>
  )
}
