"use client"

import * as React from "react"
import {
  ClockIcon,
  CubeIcon,
  GlobeAltIcon,
  SignalIcon,
} from "@heroicons/react/16/solid"

import { Badge, type ChartColor } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  createTableColumnHelper,
  DataTable,
  type ColumnSplit,
} from "@/components/ui/table"
import { Elevated } from "@/lib/elevated"
import { cn } from "@/lib/utils"

type NodeItem = {
  id: string
  service: string
  p95: number
  region: string
  status: "Healthy" | "Warming"
  color: ChartColor
}

const NODES: NodeItem[] = [
  { id: "n1", service: "API gateway", p95: 22, region: "iad1", status: "Healthy", color: "sage" },
  { id: "n2", service: "Registry CDN", p95: 14, region: "fra1", status: "Healthy", color: "sage" },
  { id: "n3", service: "Preview builder", p95: 148, region: "sfo1", status: "Warming", color: "amber" },
  { id: "n4", service: "Search worker", p95: 39, region: "iad1", status: "Healthy", color: "sage" },
]

const helper = createTableColumnHelper<NodeItem>()

const columns = helper.columns([
  helper.accessor("service", {
    id: "service",
    header: "Service",
    meta: { icon: CubeIcon },
  }),
  helper.accessor("p95", {
    id: "p95",
    header: "p95",
    meta: { icon: ClockIcon, align: "end" },
    cell: (info) => (
      <span className="text-muted-foreground tabular-nums">
        {info.getValue()} ms
      </span>
    ),
  }),
  helper.accessor("status", {
    id: "status",
    header: "Status",
    meta: { icon: SignalIcon },
    cell: (info) => (
      <Badge color={info.row.original.color}>{info.getValue()}</Badge>
    ),
  }),
  helper.accessor("region", {
    id: "region",
    header: "Region",
    meta: { icon: GlobeAltIcon, align: "end", width: 76 },
    cell: (info) => (
      <span className="ml-auto font-mono text-xs text-muted-foreground">
        {info.getValue()}
      </span>
    ),
  }),
])

const splits: ColumnSplit[] = [
  { host: "service", guest: "p95", breakpoint: 380, width: 84 },
  { host: "region", guest: "status", breakpoint: 470, width: 92, merged: "hidden" },
]

const PANEL_MIN = 300
const PANEL_START = 340
const KEY_STEP = 16
const HANDLE_WIDTH = 16

const PRESETS = [
  { label: "320px · Narrow", width: 320 },
  { label: "430px · Mid", width: 430 },
  { label: "Full width", width: 9999 },
] as const

export function ResponsivePatternsDemo() {
  const frameRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const handleRef = React.useRef<HTMLDivElement>(null)
  const [measuredWidth, setMeasuredWidth] = React.useState(PANEL_START)
  const drag = React.useRef<{ startX: number; startWidth: number } | null>(null)

  const applyWidth = React.useCallback((next: number) => {
    const frame = frameRef.current?.clientWidth
    const max = Math.max(PANEL_MIN, frame == null ? next : frame - HANDLE_WIDTH)
    const width = Math.round(Math.min(max, Math.max(PANEL_MIN, next)))
    if (panelRef.current) panelRef.current.style.width = `${width}px`
    handleRef.current?.setAttribute("aria-valuenow", `${width}`)
    handleRef.current?.setAttribute("aria-valuemax", `${max}`)
    setMeasuredWidth(width)
  }, [])

  const currentWidth = () =>
    panelRef.current?.getBoundingClientRect().width ?? PANEL_START

  React.useLayoutEffect(() => {
    applyWidth(PANEL_START)
    const frame = frameRef.current
    if (!frame) return
    const observer = new ResizeObserver(() => applyWidth(currentWidth()))
    observer.observe(frame)
    return () => observer.disconnect()
  }, [applyWidth])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { startX: event.clientX, startWidth: currentWidth() }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.dataset.dragging = ""
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    applyWidth(drag.current.startWidth + event.clientX - drag.current.startX)
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = null
    delete event.currentTarget.dataset.dragging
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP * 4 : KEY_STEP
    if (event.key === "ArrowLeft") applyWidth(currentWidth() - step)
    else if (event.key === "ArrowRight") applyWidth(currentWidth() + step)
    else if (event.key === "Home") applyWidth(PANEL_MIN)
    else if (event.key === "End") applyWidth(Infinity)
    else return
    event.preventDefault()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              onClick={() => applyWidth(preset.width)}
              size="xs"
              variant="outlined"
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          Container: {measuredWidth}px
        </span>
      </div>

      <div className="w-full" ref={frameRef}>
        <div className="relative" ref={panelRef} style={{ width: PANEL_START }}>
          <Elevated
            className="@container/resp flex flex-col overflow-hidden"
            offset={2}
            shadowLevel={2}
          >
            {/* Responsive KPI strip */}
            <div className="grid grid-cols-1 gap-2 border-b border-border/70 p-3 @min-[24rem]/resp:grid-cols-3">
              <div className="flex flex-col gap-0.5 rounded-lg bg-muted/60 px-2.5 py-2">
                <span className="text-[11px] text-muted-foreground">Uptime</span>
                <span className="text-sm font-medium text-foreground tabular-nums">
                  99.98%
                </span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-lg bg-muted/60 px-2.5 py-2">
                <span className="text-[11px] text-muted-foreground">Median</span>
                <span className="text-sm font-medium text-foreground tabular-nums">
                  31 ms
                </span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-lg bg-muted/60 px-2.5 py-2">
                <span className="text-[11px] text-muted-foreground">Nodes</span>
                <span className="text-sm font-medium text-foreground tabular-nums">
                  4 active
                </span>
              </div>
            </div>

            {/* Responsive key-value summary bar */}
            <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-1.5 border-b border-border/70 px-3.5 py-2.5 text-xs @min-[26rem]/resp:grid-cols-2">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-muted-foreground">Cluster</dt>
                <dd className="m-0 font-mono text-foreground">prom-edge-02</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-muted-foreground">Last check</dt>
                <dd className="m-0 text-foreground tabular-nums">12 s ago</dd>
              </div>
            </dl>

            {/* Responsive DataTable with column splits */}
            <DataTable
              className="pb-1 [scrollbar-gutter:auto]"
              columns={columns}
              data={NODES}
              splits={splits}
            />
          </Elevated>

          <div
            aria-label="Resize the responsive preview"
            aria-orientation="vertical"
            aria-valuemin={PANEL_MIN}
            aria-valuenow={measuredWidth}
            className={cn(
              "group/grip absolute inset-y-0 left-full flex w-4 cursor-ew-resize touch-none items-center justify-center rounded-sm outline-none",
              "focus-visible:ring-3 focus-visible:ring-ring/50",
            )}
            onKeyDown={onKeyDown}
            onPointerCancel={onPointerUp}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            ref={handleRef}
            role="separator"
            tabIndex={0}
          >
            <span className="h-8 w-1 rounded-full bg-border transition-[height,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/grip:h-10 group-hover/grip:bg-muted-foreground/40 group-focus-visible/grip:bg-muted-foreground/40 group-data-dragging/grip:h-12 group-data-dragging/grip:bg-muted-foreground/60 motion-reduce:transition-none" />
          </div>
        </div>
      </div>
    </div>
  )
}
