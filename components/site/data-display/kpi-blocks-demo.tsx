"use client"

import * as React from "react"

import { AnimatedNumber } from "@/components/site/data-display/animated-number"
import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge, type ChartColor } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Elevated } from "@/lib/elevated"

type WindowRange = "7d" | "30d" | "90d"

const WINDOW_OPTIONS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
] as const

type KpiMetric = {
  id: string
  label: string
  value: number
  format: Intl.NumberFormatOptions
  suffix?: string
  delta: string
  deltaColor?: ChartColor
  comparison: string
  spark: number[]
}

const KPI_DATA: Record<WindowRange, KpiMetric[]> = {
  "7d": [
    {
      id: "revenue",
      label: "Net revenue",
      value: 48240,
      format: {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      },
      delta: "+8.4%",
      deltaColor: "sage",
      comparison: "vs $44.5k prior 7d",
      spark: [34, 38, 36, 41, 44, 43, 48],
    },
    {
      id: "accounts",
      label: "Active workspaces",
      value: 1428,
      format: { maximumFractionDigits: 0 },
      delta: "+3.1%",
      deltaColor: "blue",
      comparison: "42 added this week",
      spark: [1290, 1315, 1340, 1362, 1388, 1410, 1428],
    },
    {
      id: "latency",
      label: "p95 response",
      value: 118,
      format: { maximumFractionDigits: 0 },
      suffix: "ms",
      delta: "+6ms",
      deltaColor: "terracotta",
      comparison: "Target under 120ms",
      spark: [104, 108, 106, 111, 114, 116, 118],
    },
  ],
  "30d": [
    {
      id: "revenue",
      label: "Net revenue",
      value: 196850,
      format: {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      },
      delta: "+14.2%",
      deltaColor: "sage",
      comparison: "vs $172.4k prior 30d",
      spark: [152, 160, 158, 171, 178, 189, 197],
    },
    {
      id: "accounts",
      label: "Active workspaces",
      value: 1428,
      format: { maximumFractionDigits: 0 },
      delta: "+11.8%",
      deltaColor: "blue",
      comparison: "151 added this month",
      spark: [1220, 1254, 1280, 1312, 1358, 1396, 1428],
    },
    {
      id: "latency",
      label: "p95 response",
      value: 109,
      format: { maximumFractionDigits: 0 },
      suffix: "ms",
      delta: "-9ms",
      deltaColor: "sage",
      comparison: "Target under 120ms",
      spark: [126, 122, 118, 115, 113, 111, 109],
    },
  ],
  "90d": [
    {
      id: "revenue",
      label: "Net revenue",
      value: 562400,
      format: {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      },
      delta: "+22.6%",
      deltaColor: "sage",
      comparison: "vs $458.7k prior 90d",
      spark: [390, 420, 448, 472, 505, 536, 562],
    },
    {
      id: "accounts",
      label: "Active workspaces",
      value: 1428,
      format: { maximumFractionDigits: 0 },
      delta: "Flat",
      comparison: "98.4% renewal rate",
      spark: [1395, 1408, 1412, 1420, 1416, 1424, 1428],
    },
    {
      id: "latency",
      label: "p95 response",
      value: 112,
      format: { maximumFractionDigits: 0 },
      suffix: "ms",
      delta: "-4ms",
      deltaColor: "sage",
      comparison: "Target under 120ms",
      spark: [121, 119, 117, 114, 116, 113, 112],
    },
  ],
}

function MiniSparkline({ points, label }: { points: number[]; label: string }) {
  const width = 120
  const height = 28
  const pad = 2
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = Math.max(1, max - min)

  const coords = points.map((pt, index) => {
    const x =
      pad + (index / Math.max(1, points.length - 1)) * (width - pad * 2)
    const y =
      height - pad - ((pt - min) / span) * (height - pad * 2)
    return { x, y }
  })

  const line = coords
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ")
  const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
  const last = coords[coords.length - 1]

  return (
    <svg
      aria-label={`${label} trend`}
      className="h-7 w-full overflow-visible"
      role="img"
      viewBox={`0 0 ${width} ${height}`}
    >
      <path className="fill-foreground/[0.06]" d={area} />
      <path
        className="stroke-foreground/65"
        d={line}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.25}
      />
      <circle
        className="fill-foreground"
        cx={last.x}
        cy={last.y}
        r={2}
      />
    </svg>
  )
}

const KPI_SNIPPET = `<Elevated className="flex flex-col gap-2 rounded-2xl p-4" offset={1}>
  <div className="flex items-center justify-between gap-2">
    <span className="text-xs font-medium text-muted-foreground">Net revenue</span>
    <Badge color="sage">+14.2%</Badge>
  </div>
  <p className="text-2xl font-medium tracking-tight tabular-nums">$196,850</p>
  <p className="text-xs text-muted-foreground tabular-nums">vs $172.4k prior 30d</p>
</Elevated>`

export function KpiBlocksDemo() {
  const [range, setRange] = React.useState<WindowRange>("30d")
  const [showContext, setShowContext] = React.useState(true)
  const [showSpark, setShowSpark] = React.useState(true)

  const metrics = KPI_DATA[range]

  return (
    <PlaygroundFigure code={KPI_SNIPPET}>
      <div className="@container/kpis p-5">
        <div className="grid grid-cols-1 gap-3 @min-[30rem]/kpis:grid-cols-3">
          {metrics.map((metric) => (
            <Elevated
              className="flex min-w-0 flex-col gap-2 rounded-2xl p-4"
              key={metric.id}
              offset={1}
              shadowLevel={1}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-muted-foreground">
                  {metric.label}
                </span>
                {showContext ? (
                  <Badge color={metric.deltaColor} className="tabular-nums">
                    {metric.delta}
                  </Badge>
                ) : null}
              </div>

              <div className="text-2xl font-medium tracking-tight text-foreground">
                <AnimatedNumber
                  format={metric.format}
                  suffix={
                    metric.suffix ? (
                      <span className="ml-0.5 text-sm font-normal text-muted-foreground">
                        {metric.suffix}
                      </span>
                    ) : undefined
                  }
                  value={metric.value}
                />
              </div>

              {showSpark ? (
                <div className="pt-1">
                  <MiniSparkline label={metric.label} points={metric.spark} />
                </div>
              ) : null}

              {showContext ? (
                <p className="truncate text-xs text-muted-foreground tabular-nums">
                  {metric.comparison}
                </p>
              ) : null}
            </Elevated>
          ))}
        </div>
      </div>

      <PlaygroundRow label="window">
        <PlaygroundOptions
          label="Reporting window"
          onValueChange={setRange}
          options={WINDOW_OPTIONS}
          value={range}
        />
      </PlaygroundRow>

      <PlaygroundRow className="flex-wrap gap-x-5 gap-y-1">
        <Switch
          checked={showContext}
          label="Delta & baseline"
          onToggle={() => setShowContext((prev) => !prev)}
        />
        <Switch
          checked={showSpark}
          label="Inline sparkline"
          onToggle={() => setShowSpark((prev) => !prev)}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
