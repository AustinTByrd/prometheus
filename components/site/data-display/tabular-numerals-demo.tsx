"use client"

import * as React from "react"
import { ArrowPathIcon, PauseIcon, PlayIcon } from "@heroicons/react/16/solid"

import { AnimatedNumber } from "@/components/site/data-display/animated-number"
import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type FormatMode = "currency" | "compact" | "percent" | "precise"

const FORMAT_OPTIONS = [
  { value: "currency", label: "Currency" },
  { value: "precise", label: "Decimals" },
  { value: "percent", label: "Percent" },
  { value: "compact", label: "Compact" },
] as const

const FORMAT_CONFIG: Record<
  FormatMode,
  {
    intl: Intl.NumberFormatOptions
    samples: { label: string; base: number; delta: number }[]
    snippet: string
  }
> = {
  currency: {
    intl: {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
    samples: [
      { label: "North America", base: 1111.11, delta: 147.25 },
      { label: "Western Europe", base: 8888.88, delta: 213.4 },
      { label: "Asia Pacific", base: 4209.5, delta: 189.15 },
      { label: "Latin America", base: 1042.08, delta: 96.8 },
    ],
    snippet: `<span className="text-right tabular-nums">
  {new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)}
</span>`,
  },
  precise: {
    intl: { minimumFractionDigits: 3, maximumFractionDigits: 3 },
    samples: [
      { label: "p50 latency (ms)", base: 11.114, delta: 1.72 },
      { label: "p95 latency (ms)", base: 88.842, delta: 4.35 },
      { label: "p99 latency (ms)", base: 142.095, delta: 7.18 },
      { label: "Max burst (ms)", base: 201.418, delta: 9.64 },
    ],
    snippet: `<span className="text-right tabular-nums">
  {new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(latencyMs)}
</span>`,
  },
  percent: {
    intl: {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
    samples: [
      { label: "Checkout", base: 0.1114, delta: 0.017 },
      { label: "Onboarding", base: 0.8842, delta: 0.012 },
      { label: "Retention D30", base: 0.4195, delta: 0.019 },
      { label: "Expansion", base: 0.1088, delta: 0.014 },
    ],
    snippet: `<span className="text-right tabular-nums">
  {new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
  }).format(ratio)}
</span>`,
  },
  compact: {
    intl: { notation: "compact", maximumFractionDigits: 2 },
    samples: [
      { label: "Requests", base: 111400, delta: 18200 },
      { label: "Cache hits", base: 884200, delta: 24900 },
      { label: "Edge jobs", base: 41950, delta: 7400 },
      { label: "Webhooks", base: 10880, delta: 3150 },
    ],
    snippet: `<span className="text-right tabular-nums">
  {new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(count)}
</span>`,
  },
}

const STEP_MULTIPLIERS = [0, 1, 2.3, 0.7, 3.1, 1.6]

export function TabularNumeralsDemo() {
  const [formatMode, setFormatMode] = React.useState<FormatMode>("currency")
  const [step, setStep] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % STEP_MULTIPLIERS.length)
    }, 1100)
    return () => window.clearInterval(id)
  }, [playing])

  const config = FORMAT_CONFIG[formatMode]
  const multiplier = STEP_MULTIPLIERS[step]

  const rows = config.samples.map((row, index) => {
    const swing = index % 2 === 0 ? 1 : -0.6
    const raw = row.base + row.delta * multiplier * swing
    const value = formatMode === "percent" ? Math.max(0.01, Math.min(0.999, raw)) : Math.max(0, raw)
    return { label: row.label, value }
  })

  return (
    <PlaygroundFigure code={config.snippet}>
      <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {(
          [
            {
              key: "tabular",
              heading: "tabular-nums",
              note: "Every digit shares one advance width. Decimals and columns stay locked.",
              tabular: true,
            },
            {
              key: "proportional",
              heading: "proportional-nums",
              note: "Narrow 1s and wide 8s shift the column edge and jump while updating.",
              tabular: false,
            },
          ] as const
        ).map((panel) => (
          <div className="flex flex-col gap-4 p-5" key={panel.key}>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs font-medium text-foreground">
                  {panel.heading}
                </code>
                <span className="text-xs text-muted-foreground">
                  {panel.tabular ? "Recommended" : "Prose only"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{panel.note}</p>
            </div>

            <div className="relative flex flex-col divide-y divide-border/60 rounded-xl border border-border/70 bg-background/60 px-3.5 py-1">
              {/* Vertical alignment guide along the right edge of the figures */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-2 right-3.5 w-px",
                  panel.tabular
                    ? "bg-foreground/20"
                    : "border-r border-dashed border-muted-foreground/35",
                )}
              />
              {rows.map((row) => (
                <div
                  className="flex items-baseline justify-between gap-3 py-2 text-sm"
                  key={row.label}
                >
                  <span className="min-w-0 truncate text-muted-foreground">
                    {row.label}
                  </span>
                  <AnimatedNumber
                    className="shrink-0 font-medium text-foreground"
                    format={config.intl}
                    tabular={panel.tabular}
                    value={row.value}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <PlaygroundRow label="format">
        <PlaygroundOptions
          label="Number format"
          onValueChange={setFormatMode}
          options={FORMAT_OPTIONS}
          value={formatMode}
        />
      </PlaygroundRow>

      <PlaygroundRow className="flex-wrap justify-between" label="motion">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => setPlaying((prev) => !prev)}
            size="sm"
            variant={playing ? "primary" : "default"}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            {playing ? "Pause stream" : "Stream updates"}
          </Button>
          <Button
            onClick={() =>
              setStep((prev) => (prev + 1) % STEP_MULTIPLIERS.length)
            }
            size="sm"
            variant="outlined"
          >
            <ArrowPathIcon />
            Step values
          </Button>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          Tick {step + 1} / {STEP_MULTIPLIERS.length}
        </span>
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
