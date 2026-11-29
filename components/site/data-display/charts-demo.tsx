"use client"

import * as React from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import {
  BarChart,
  ChartKey,
  chartPalette,
  LineChart,
  type BarDatum,
  type ChartSeries,
  type LineDatum,
} from "@/components/ui/data-display"
import { Switch } from "@/components/ui/switch"

type ChartView = "bar" | "line" | "compare"

const VIEW_OPTIONS = [
  { value: "bar", label: "Bar · Categories" },
  { value: "line", label: "Line · Sequence" },
  { value: "compare", label: "Both" },
] as const

const PALETTE_SERIES: ChartSeries[] = chartPalette.slice(0, 4).map((color, index) => ({
  key: color,
  label: `${index + 1} · ${color[0].toUpperCase()}${color.slice(1)}`,
  color,
}))

const formatRequests = (value: number) =>
  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value)

export function ChartsReferenceDemo() {
  const [view, setView] = React.useState<ChartView>("compare")
  const [showIncomplete, setShowIncomplete] = React.useState(true)
  const [sharedScale, setSharedScale] = React.useState(false)

  const categoryData: BarDatum[] = [
    { label: "Docs", value: 42800 },
    { label: "Registry", value: 68400 },
    { label: "CLI", value: 31200 },
    {
      label: "Preview",
      value: showIncomplete
        ? { value: 24900, partial: true, note: "partial week" }
        : 24900,
    },
  ]

  const sequenceData: LineDatum[] = [
    { label: "Mon", value: 28400 },
    { label: "Tue", value: 36100 },
    { label: "Wed", value: 44800 },
    { label: "Thu", value: showIncomplete ? null : 41200 },
    { label: "Fri", value: 52600 },
    { label: "Sat", value: 34900 },
    { label: "Sun", value: { value: 47300, note: "release day" } },
  ]

  const sharedMax = sharedScale ? 80000 : undefined

  const snippet =
    view === "line"
      ? `<LineChart
  title="Daily registry requests"
  detail="· Last 7 days"
  caption="Daily requests across the week"
  data={sequenceData}
  totals={<><b className="font-medium text-foreground">Friday</b> peaks after release notes go live.</>}
/>`
      : `<BarChart
  title="Requests by surface"
  caption="Weekly requests grouped by surface"
  data={categoryData}
  totals={<><b className="font-medium text-foreground">Registry</b> carries more than half the traffic.</>}
/>`

  return (
    <PlaygroundFigure code={snippet}>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            Discrete categories take palette fills in order; time series stay monochrome.
          </span>
          <ChartKey aria-label="Series order" series={PALETTE_SERIES} />
        </div>

        <div className="grid grid-cols-1 gap-4">
          {view === "bar" || view === "compare" ? (
            <BarChart
              caption="Weekly requests grouped by Prometheus surface"
              categoryLabel="Surface"
              data={categoryData}
              detail="· Categorical"
              format={formatRequests}
              formatTick={formatRequests}
              max={sharedMax}
              title="Requests by surface"
              totals={
                <>
                  <b className="font-medium text-foreground">Registry</b> leads
                  this week
                  {showIncomplete
                    ? " — Preview is hatched because the period is still open."
                    : "."}
                </>
              }
              valueLabel="Requests"
            />
          ) : null}

          {view === "line" || view === "compare" ? (
            <LineChart
              caption="Daily registry requests from Monday through Sunday"
              categoryLabel="Day"
              data={sequenceData}
              detail="· Ordered sequence"
              format={formatRequests}
              formatTick={formatRequests}
              max={sharedMax}
              title="Daily registry requests"
              totals={
                <>
                  <b className="font-medium text-foreground">Friday</b> peaks at
                  52.6k
                  {showIncomplete
                    ? " — Thursday breaks cleanly rather than interpolating a missing day."
                    : "."}
                </>
              }
              valueLabel="Requests"
            />
          ) : null}
        </div>
      </div>

      <PlaygroundRow label="chart">
        <PlaygroundOptions
          label="Chart type"
          onValueChange={setView}
          options={VIEW_OPTIONS}
          value={view}
        />
      </PlaygroundRow>

      <PlaygroundRow className="flex-wrap gap-x-5 gap-y-1">
        <Switch
          checked={showIncomplete}
          label="Partial & missing data"
          onToggle={() => setShowIncomplete((prev) => !prev)}
        />
        <Switch
          checked={sharedScale}
          label="Shared max (80k)"
          onToggle={() => setSharedScale((prev) => !prev)}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
