"use client"

import * as React from "react"
import {
  ClockIcon,
  CubeIcon,
  GlobeAltIcon,
  SignalIcon,
} from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge, type ChartColor } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  createTableColumnHelper,
  DataTable,
  type ColumnSplit,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type ServiceRow = {
  kind: "service"
  id: string
  name: string
  region: string
  status: "Healthy" | "Degraded" | "Paused"
  statusColor?: ChartColor
  p95Ms: number | null
  requests: number | null
}

type RegionGroup = {
  kind: "group"
  id: string
  label: string
  count: number
}

type TableEntry = ServiceRow | RegionGroup

const SERVICES: ServiceRow[] = [
  {
    kind: "service",
    id: "edge-router",
    name: "Edge router",
    region: "iad1",
    status: "Healthy",
    statusColor: "sage",
    p95Ms: 18,
    requests: 412800,
  },
  {
    kind: "service",
    id: "billing-ledger",
    name: "Billing ledger",
    region: "iad1",
    status: "Healthy",
    statusColor: "sage",
    p95Ms: 64,
    requests: 89420,
  },
  {
    kind: "service",
    id: "search-index",
    name: "Search index",
    region: "fra1",
    status: "Degraded",
    statusColor: "amber",
    p95Ms: 214,
    requests: 154300,
  },
  {
    kind: "service",
    id: "webhook-relay",
    name: "Webhook relay",
    region: "fra1",
    status: "Healthy",
    statusColor: "sage",
    p95Ms: 42,
    requests: 63910,
  },
  {
    kind: "service",
    id: "archive-worker",
    name: "Archive worker",
    region: "sfo1",
    status: "Paused",
    p95Ms: null,
    requests: null,
  },
]

const GROUPED_ENTRIES: TableEntry[] = [
  { kind: "group", id: "grp-us", label: "US East · iad1", count: 2 },
  SERVICES[0],
  SERVICES[1],
  { kind: "group", id: "grp-eu", label: "EU Central · fra1", count: 2 },
  SERVICES[2],
  SERVICES[3],
  { kind: "group", id: "grp-west", label: "US West · sfo1", count: 1 },
  SERVICES[4],
]

type Density = "compact" | "default" | "comfortable"

const DENSITY_OPTIONS = [
  { value: "compact", label: "Compact (32px)" },
  { value: "default", label: "Default (36px)" },
  { value: "comfortable", label: "Comfortable (44px)" },
] as const

const DENSITY_SIZE: Record<Density, number> = {
  compact: 32,
  default: 36,
  comfortable: 44,
}

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
})

const helper = createTableColumnHelper<TableEntry>()

const columns = helper.columns([
  helper.accessor((row) => (row.kind === "service" ? row.name : row.label), {
    id: "name",
    header: "Service",
    meta: { icon: CubeIcon, align: "start" },
    cell: (info) => (
      <span className="font-medium text-foreground">
        {info.getValue()}
      </span>
    ),
  }),
  helper.accessor((row) => (row.kind === "service" ? row.status : null), {
    id: "status",
    header: "Status",
    meta: { icon: SignalIcon, width: 96 },
    cell: (info) => {
      const row = info.row.original
      if (row.kind !== "service") return null
      return <Badge color={row.statusColor}>{row.status}</Badge>
    },
  }),
  helper.accessor((row) => (row.kind === "service" ? row.p95Ms : null), {
    id: "p95",
    header: "p95",
    meta: { icon: ClockIcon, align: "end", width: 84 },
    cell: (info) => {
      const val = info.getValue()
      return (
        <span className="ml-auto text-right text-muted-foreground tabular-nums">
          {val == null ? "—" : `${val} ms`}
        </span>
      )
    },
  }),
  helper.accessor((row) => (row.kind === "service" ? row.requests : null), {
    id: "requests",
    header: "Req / hr",
    meta: { icon: GlobeAltIcon, align: "end", width: 94 },
    cell: (info) => {
      const val = info.getValue()
      return (
        <span className="ml-auto text-right font-medium text-foreground tabular-nums">
          {val == null ? "—" : compactNumber.format(val)}
        </span>
      )
    },
  }),
])

const splits: ColumnSplit[] = [
  { host: "name", guest: "p95", breakpoint: 380, width: 84 },
  { host: "requests", guest: "status", breakpoint: 470, width: 96, merged: "hidden" },
]

const TABLE_SNIPPET = `const columns = helper.columns([
  helper.accessor("name", { header: "Service", meta: { align: "start" } }),
  helper.accessor("status", { header: "Status", meta: { width: 96 } }),
  helper.accessor("p95Ms", { header: "p95", meta: { align: "end", width: 84 } }),
  helper.accessor("requests", { header: "Req / hr", meta: { align: "end", width: 94 } }),
])

<DataTable columns={columns} data={rows} estimateSize={36} splits={splits} />`

export function TablesReferenceDemo() {
  const [density, setDensity] = React.useState<Density>("default")
  const [grouped, setGrouped] = React.useState(true)
  const [showHeader, setShowHeader] = React.useState(true)

  const data: TableEntry[] = grouped ? GROUPED_ENTRIES : SERVICES

  return (
    <PlaygroundFigure code={TABLE_SNIPPET}>
      <div className="p-2 sm:p-3">
        <DataTable
          className={cn(
            "[scrollbar-gutter:auto]",
            density === "compact" && "[&_[role=cell]>div]:h-8 [&_[role=cell]]:text-xs",
            density === "comfortable" && "[&_[role=cell]>div]:h-11",
          )}
          columns={columns}
          data={data}
          estimateSize={DENSITY_SIZE[density]}
          groupRow={(item) =>
            item.kind === "group" ? (
              <>
                <span className="truncate text-foreground">{item.label}</span>
                <span className="ml-auto tabular-nums">{item.count}</span>
              </>
            ) : null
          }
          groupSize={density === "compact" ? 34 : 38}
          key={density}
          showHeader={showHeader}
          splits={splits}
        />
      </div>

      <PlaygroundRow label="density">
        <PlaygroundOptions
          label="Table density"
          onValueChange={setDensity}
          options={DENSITY_OPTIONS}
          value={density}
        />
      </PlaygroundRow>

      <PlaygroundRow className="flex-wrap gap-x-5 gap-y-1">
        <Switch
          checked={grouped}
          label="Group rows"
          onToggle={() => setGrouped((prev) => !prev)}
        />
        <Switch
          checked={showHeader}
          label="Column header"
          onToggle={() => setShowHeader((prev) => !prev)}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
