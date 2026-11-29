"use client"

import * as React from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge } from "@/components/ui/badge"
import { List, ListItem } from "@/components/ui/list"
import { cn } from "@/lib/utils"

type LayoutMode = "split" | "grid" | "stacked"

const LAYOUT_OPTIONS = [
  { value: "split", label: "Inline split" },
  { value: "grid", label: "Two-column" },
  { value: "stacked", label: "Stacked" },
] as const

type RecordField = {
  term: string
  value: React.ReactNode
  tabular?: boolean
  mono?: boolean
}

const DEPLOYMENT_RECORD: RecordField[] = [
  { term: "Release", value: "v0.2.0", mono: true, tabular: true },
  {
    term: "Status",
    value: <Badge color="sage">Published</Badge>,
  },
  { term: "Region", value: "iad1 · Washington, D.C." },
  { term: "Build duration", value: "14.8 s", tabular: true },
  { term: "Bundle delta", value: "+1.4 kB gzip", tabular: true },
  { term: "Rollback target", value: "—" },
]

const RELATED_LINKS = [
  { title: "Registry manifest", meta: "public/r/registry.json", href: "/component/data-foundations" },
  { title: "Table splits", meta: "TanStack Virtual", href: "/component/table" },
  { title: "Chart palette", meta: "6 pastels", href: "/component/data-foundations" },
]

const SNIPPETS: Record<LayoutMode, string> = {
  split: `<dl className="divide-y divide-border/70 text-sm">
  <div className="flex items-baseline justify-between gap-4 py-2.5">
    <dt className="text-muted-foreground">Build duration</dt>
    <dd className="font-medium text-foreground tabular-nums">14.8 s</dd>
  </div>
</dl>`,
  grid: `<dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-6 gap-y-2.5 text-sm">
  <dt className="text-muted-foreground">Build duration</dt>
  <dd className="font-medium text-foreground tabular-nums">14.8 s</dd>
</dl>`,
  stacked: `<dl className="grid grid-cols-2 gap-4 text-sm">
  <div className="flex flex-col gap-1">
    <dt className="text-xs text-muted-foreground">Build duration</dt>
    <dd className="font-medium text-foreground tabular-nums">14.8 s</dd>
  </div>
</dl>`,
}

export function KeyValueDemo() {
  const [layout, setLayout] = React.useState<LayoutMode>("split")

  return (
    <PlaygroundFigure code={SNIPPETS[layout]}>
      <div className="flex flex-col gap-6 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            Read-only record metadata (semantic{" "}
            <code className="font-mono">&lt;dl&gt;</code>)
          </p>

          {layout === "split" ? (
            <dl className="m-0 divide-y divide-border/70 text-sm">
              {DEPLOYMENT_RECORD.map((field) => (
                <div
                  className="flex items-baseline justify-between gap-4 py-2.5"
                  key={field.term}
                >
                  <dt className="shrink-0 text-muted-foreground">
                    {field.term}
                  </dt>
                  <dd
                    className={cn(
                      "m-0 min-w-0 truncate text-right font-medium text-foreground",
                      field.tabular && "tabular-nums",
                      field.mono && "font-mono text-xs",
                      field.value === "—" && "font-normal text-muted-foreground",
                    )}
                  >
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {layout === "grid" ? (
            <dl className="m-0 grid grid-cols-[minmax(7.5rem,auto)_1fr] items-baseline gap-x-6 gap-y-2.5 text-sm">
              {DEPLOYMENT_RECORD.map((field) => (
                <React.Fragment key={field.term}>
                  <dt className="text-muted-foreground">{field.term}</dt>
                  <dd
                    className={cn(
                      "m-0 min-w-0 truncate font-medium text-foreground",
                      field.tabular && "tabular-nums",
                      field.mono && "font-mono text-xs",
                      field.value === "—" && "font-normal text-muted-foreground",
                    )}
                  >
                    {field.value}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          ) : null}

          {layout === "stacked" ? (
            <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {DEPLOYMENT_RECORD.map((field) => (
                <div className="flex min-w-0 flex-col gap-1" key={field.term}>
                  <dt className="text-xs text-muted-foreground">
                    {field.term}
                  </dt>
                  <dd
                    className={cn(
                      "m-0 min-w-0 truncate text-sm font-medium text-foreground",
                      field.tabular && "tabular-nums",
                      field.mono && "font-mono text-xs",
                      field.value === "—" && "font-normal text-muted-foreground",
                    )}
                  >
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div className="border-t border-border/70 pt-5">
          <List label="Navigable destinations (List)">
            {RELATED_LINKS.map((item) => (
              <ListItem
                href={item.href}
                key={item.title}
                meta={item.meta}
              >
                {item.title}
              </ListItem>
            ))}
          </List>
        </div>
      </div>

      <PlaygroundRow label="layout">
        <PlaygroundOptions
          label="Description list layout"
          onValueChange={setLayout}
          options={LAYOUT_OPTIONS}
          value={layout}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
