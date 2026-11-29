"use client"

import * as React from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type DensityMode = "compact" | "default" | "comfortable"
type OverflowMode = "truncate" | "wrap" | "middle"
type AlignMode = "canonical" | "unaligned"

const DENSITY_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "comfortable", label: "Comfortable" },
] as const

const OVERFLOW_OPTIONS = [
  { value: "truncate", label: "Truncate" },
  { value: "wrap", label: "Wrap" },
  { value: "middle", label: "Middle ID" },
] as const

const ALIGN_OPTIONS = [
  { value: "canonical", label: "Canonical" },
  { value: "unaligned", label: "Misaligned" },
] as const

const DENSITY_SPEC: Record<
  DensityMode,
  { rowClass: string; textClass: string; tokenNote: string }
> = {
  compact: {
    rowClass: "py-1.5 px-3",
    textClass: "text-xs",
    tokenNote: "32px · py-1.5 · text-xs · dense operational tables & inspectors",
  },
  default: {
    rowClass: "py-2 px-3",
    textClass: "text-sm",
    tokenNote: "36px · py-2 · text-sm · DataTable default estimateSize={36}",
  },
  comfortable: {
    rowClass: "py-3 px-3.5",
    textClass: "text-sm",
    tokenNote: "44px · py-3 · text-sm · ListItem h-11 & touch-friendly lists",
  },
}

type SampleRow = {
  id: string
  tokenStart: string
  tokenEnd: string
  title: string
  status: string
  statusColor?: "sage" | "amber" | "blue"
  amount: string
}

const SAMPLE_ROWS: SampleRow[] = [
  {
    id: "prom_prod_0192837465902a14f8c2",
    tokenStart: "prom_prod_0192",
    tokenEnd: "a14f8c2",
    title: "Production checkout settlement webhook pipeline (North America primary)",
    status: "Active",
    statusColor: "sage",
    amount: "$14,820.00",
  },
  {
    id: "prom_stag_0847162539014b77d9e1",
    tokenStart: "prom_stag_0847",
    tokenEnd: "b77d9e1",
    title: "Quarterly customer invoice export job with PDF archival",
    status: "Queued",
    statusColor: "blue",
    amount: "$942.50",
  },
  {
    id: "prom_warn_0561928374619e03c4a9",
    tokenStart: "prom_warn_0561",
    tokenEnd: "e03c4a9",
    title: "Legacy partner reconciliation feed awaiting schema migration",
    status: "Retry",
    statusColor: "amber",
    amount: "$64.00",
  },
]

export function DensityTruncationDemo() {
  const [density, setDensity] = React.useState<DensityMode>("default")
  const [overflow, setOverflow] = React.useState<OverflowMode>("truncate")
  const [align, setAlign] = React.useState<AlignMode>("canonical")

  const spec = DENSITY_SPEC[density]

  return (
    <PlaygroundFigure>
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">{spec.tokenNote}</span>
          <span>
            {align === "canonical"
              ? "Text left · Numbers right + tabular-nums"
              : "Anti-pattern: left-aligned proportional numbers"}
          </span>
        </div>

        <TooltipProvider>
          <div className="overflow-hidden rounded-xl border border-border/80 bg-background/60">
            <div
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_5rem_6.5rem] items-center gap-3 border-b border-border/80 px-3 py-2 text-xs font-medium text-muted-foreground",
              )}
            >
              <span>{overflow === "middle" ? "Identifier" : "Job"}</span>
              <span>Status</span>
              <span
                className={cn(
                  align === "canonical" ? "text-right" : "text-left",
                )}
              >
                Volume
              </span>
            </div>

            <div className="divide-y divide-border/60">
              {SAMPLE_ROWS.map((row) => (
                <div
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_5rem_6.5rem] items-center gap-3 transition-[padding] duration-(--duration-fast) ease-(--ease-standard)",
                    spec.rowClass,
                    spec.textClass,
                  )}
                  key={row.id}
                >
                  <div className="min-w-0">
                    {overflow === "truncate" ? (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span
                              className="block truncate font-medium text-foreground"
                              tabIndex={0}
                            />
                          }
                        >
                          {row.title}
                        </TooltipTrigger>
                        <TooltipContent>{row.title}</TooltipContent>
                      </Tooltip>
                    ) : null}

                    {overflow === "wrap" ? (
                      <p className="m-0 text-pretty font-medium text-foreground">
                        {row.title}
                      </p>
                    ) : null}

                    {overflow === "middle" ? (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span
                              className="inline-flex max-w-full items-baseline font-mono text-xs text-foreground"
                              tabIndex={0}
                            />
                          }
                        >
                          <span className="min-w-0 truncate">
                            {row.tokenStart}
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            …
                          </span>
                          <span className="shrink-0">{row.tokenEnd}</span>
                        </TooltipTrigger>
                        <TooltipContent className="font-mono text-xs">
                          {row.id}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                  </div>

                  <div>
                    <Badge color={row.statusColor}>{row.status}</Badge>
                  </div>

                  <span
                    className={cn(
                      "font-medium text-foreground",
                      align === "canonical"
                        ? "text-right tabular-nums"
                        : "text-left proportional-nums text-muted-foreground",
                    )}
                  >
                    {row.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TooltipProvider>
      </div>

      <PlaygroundRow label="density">
        <PlaygroundOptions
          label="Row density"
          onValueChange={setDensity}
          options={DENSITY_OPTIONS}
          value={density}
        />
      </PlaygroundRow>

      <PlaygroundRow label="overflow">
        <PlaygroundOptions
          label="Text overflow strategy"
          onValueChange={setOverflow}
          options={OVERFLOW_OPTIONS}
          value={overflow}
        />
      </PlaygroundRow>

      <PlaygroundRow label="alignment">
        <PlaygroundOptions
          label="Column alignment"
          onValueChange={setAlign}
          options={ALIGN_OPTIONS}
          value={align}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
