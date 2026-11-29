"use client"

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react"
import {
  ArrowPathIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  LinkIcon,
  PlayIcon,
} from "@heroicons/react/16/solid"

import { Button } from "@/components/ui/button"
import { Elevated } from "@/lib/elevated"
import { duration, ease } from "@/lib/motion"
import type { Machine, MachineState, MachineTransition } from "@/lib/state-machines"
import { cn } from "@/lib/utils"

export type HistoryEntry = {
  from: string
  to: string
  event: string
  guard?: string
  jumped?: boolean
}

const HISTORY_LIMIT = 6

export function useMachine(
  machine: Machine,
  options: { timers?: boolean; state?: string; syncUrl?: boolean } = {}
) {
  const { timers = true, state: controlled, syncUrl = true } = options
  const [internal, setInternal] = useState(machine.initial)
  const [last, setLast] = useState<MachineTransition | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [pinned, setPinned] = useState(false)
  const state = controlled ?? internal
  const stateRef = useRef(state)
  stateRef.current = state
  const previous = useRef(controlled)

  useEffect(() => {
    if (controlled === undefined) return
    const from = previous.current
    previous.current = controlled
    if (from === undefined || from === controlled) return
    const matched =
      machine.transitions.find((item) => item.from === from && item.to === controlled) ?? null
    setLast(matched)
    setHistory((prev) => [
      ...prev.slice(-(HISTORY_LIMIT - 1)),
      matched
        ? { from: matched.from, to: matched.to, event: matched.event, guard: matched.guard }
        : { from, to: controlled, event: "INSPECT", jumped: true },
    ])
  }, [controlled, machine])

  const take = useCallback((transition: MachineTransition) => {
    if (transition.from !== stateRef.current) return
    stateRef.current = transition.to
    setPinned(false)
    setInternal(transition.to)
    setLast(transition)
    setHistory((prev) => [
      ...prev.slice(-(HISTORY_LIMIT - 1)),
      {
        from: transition.from,
        to: transition.to,
        event: transition.event,
        guard: transition.guard,
      },
    ])
  }, [])

  const send = useCallback(
    (event: string, guard?: string) => {
      const transition = machine.transitions.find(
        (item) =>
          item.from === stateRef.current &&
          item.event === event &&
          (guard === undefined || item.guard === guard)
      )
      if (transition) take(transition)
      return transition
    },
    [machine, take]
  )

  const select = useCallback(
    (stateId: string) => {
      if (!machine.states.some((item) => item.id === stateId)) return
      if (stateId === stateRef.current) {
        setPinned(true)
        return
      }
      const from = stateRef.current
      const direct = machine.transitions.find(
        (item) => item.from === from && item.to === stateId
      )
      const hasAuto = machine.transitions.some(
        (item) => item.from === stateId && item.after !== undefined
      )
      stateRef.current = stateId
      setPinned(hasAuto)
      setInternal(stateId)
      setLast(direct ?? null)
      setHistory((prev) => [
        ...prev.slice(-(HISTORY_LIMIT - 1)),
        direct
          ? { from: direct.from, to: direct.to, event: direct.event, guard: direct.guard }
          : { from, to: stateId, event: "INSPECT", jumped: true },
      ])
    },
    [machine]
  )

  const reset = useCallback(() => {
    stateRef.current = machine.initial
    setPinned(false)
    setInternal(machine.initial)
    setLast(null)
    setHistory([])
  }, [machine])

  const resume = useCallback(() => {
    setPinned(false)
  }, [])

  useEffect(() => {
    if (!syncUrl || controlled !== undefined) return
    const params = new URLSearchParams(window.location.search)
    const targetMachine = params.get("machine")
    const targetState = params.get("state")
    if (!targetState) return
    if (targetMachine && targetMachine !== machine.id) return
    if (!machine.states.some((item) => item.id === targetState)) return
    select(targetState)
  }, [syncUrl, controlled, machine, select])

  useEffect(() => {
    if (!timers || pinned || controlled !== undefined) return
    const auto = machine.transitions.find(
      (item) => item.from === state && item.after !== undefined
    )
    if (!auto) return
    const timeout = window.setTimeout(() => take(auto), auto.after)
    return () => window.clearTimeout(timeout)
  }, [state, timers, pinned, controlled, machine, take])

  return { state, last, history, pinned, send, take, select, reset, resume }
}

const CELL_W = 200
const CELL_H = 92
const NODE_W = 116
const NODE_H = 34
const TOP = 26
const LINE = 11
const CHAR_W = 5.8

type Point = { x: number; y: number }

/** Machines are authored left to right; the diagram stacks them top to bottom to fit the column. */
function centerOf(state: MachineState): Point {
  return {
    x: state.at[1] * CELL_W + CELL_W / 2,
    y: state.at[0] * CELL_H + CELL_H / 2 + TOP,
  }
}

function Label({
  lines,
  x,
  y,
  anchor,
  grow,
  className,
}: {
  lines: string[]
  x: number
  y: number
  anchor: "start" | "middle" | "end"
  /** up stacks lines above y, down below it, center around it. */
  grow: "up" | "down" | "center"
  className: string
}) {
  const first =
    grow === "up"
      ? y - (lines.length - 1) * LINE
      : grow === "down"
        ? y + LINE * 0.8
        : y - ((lines.length - 1) * LINE) / 2 + LINE * 0.35
  return (
    <text
      className={className}
      paintOrder="stroke"
      stroke="var(--card)"
      strokeWidth={4}
      textAnchor={anchor}
    >
      {lines.map((line, index) => (
        <tspan key={line} x={x} y={first + index * LINE}>
          {line}
        </tspan>
      ))}
    </text>
  )
}

function edgeOfBox(center: Point, toward: Point): Point {
  const dx = toward.x - center.x
  const dy = toward.y - center.y
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return center
  const scale = Math.min(
    Math.abs(dx) > 0.01 ? (NODE_W / 2 + 3) / Math.abs(dx) : Infinity,
    Math.abs(dy) > 0.01 ? (NODE_H / 2 + 3) / Math.abs(dy) : Infinity
  )
  return { x: center.x + dx * scale, y: center.y + dy * scale }
}

function distanceToSegment(point: Point, a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy || 1
  const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length))
  return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy))
}

type Edge = {
  key: string
  from: MachineState
  to: MachineState
  events: string[]
  transitions: MachineTransition[]
  timed: boolean
}

function edgesOf(machine: Machine) {
  const byKey = new Map<string, Edge>()
  for (const transition of machine.transitions) {
    const key = `${transition.from}->${transition.to}`
    const from = machine.states.find((state) => state.id === transition.from)
    const to = machine.states.find((state) => state.id === transition.to)
    if (!from || !to) continue
    const edge = byKey.get(key) ?? {
      key,
      from,
      to,
      events: [],
      transitions: [],
      timed: false,
    }
    if (!edge.events.includes(transition.event)) edge.events.push(transition.event)
    if (transition.after !== undefined) edge.timed = true
    edge.transitions.push(transition)
    byKey.set(key, edge)
  }
  return [...byKey.values()]
}

type LabelSpot = {
  x: number
  y: number
  anchor: "start" | "middle" | "end"
  grow: "up" | "down" | "center"
}

type Placed = { edge: Edge; d: string; label: LabelSpot }

type Box = { x: number; y: number; w: number; h: number }

function boxOf(spot: LabelSpot, lines: string[]): Box {
  const w = Math.max(...lines.map((line) => line.length)) * CHAR_W
  const h = lines.length * LINE
  const x =
    spot.anchor === "start" ? spot.x : spot.anchor === "end" ? spot.x - w : spot.x - w / 2
  const y =
    spot.grow === "up"
      ? spot.y - h + 3
      : spot.grow === "down"
        ? spot.y
        : spot.y - h / 2
  return { x, y, w, h }
}

function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}

function spotBeside(point: Point, normal: Point, gap: number): LabelSpot {
  if (Math.abs(normal.x) >= Math.abs(normal.y)) {
    return {
      x: point.x + Math.sign(normal.x || 1) * gap,
      y: point.y,
      anchor: normal.x >= 0 ? "start" : "end",
      grow: "center",
    }
  }
  return {
    x: point.x,
    y: point.y + (normal.y > 0 ? gap - 1 : -gap + 1),
    anchor: "middle",
    grow: normal.y > 0 ? "down" : "up",
  }
}

function place(machine: Machine, edges: Edge[]): Placed[] {
  const keys = new Set(edges.map((edge) => edge.key))
  const taken: Box[] = machine.states.map((item) => {
    const center = centerOf(item)
    return {
      x: center.x - NODE_W / 2 - 2,
      y: center.y - NODE_H / 2 - 2,
      w: NODE_W + 4,
      h: NODE_H + 4,
    }
  })
  const settle = (lines: string[], candidates: LabelSpot[]) => {
    const spot =
      candidates.find((item) => {
        const box = boxOf(item, lines)
        return !taken.some((other) => overlaps(box, other))
      }) ?? candidates[0]
    taken.push(boxOf(spot, lines))
    return spot
  }

  return edges.map((edge) => {
    const a = centerOf(edge.from)

    if (edge.from.id === edge.to.id) {
      const crowded = machine.states.some(
        (item) => item.at[0] === edge.from.at[0] && item.at[1] === edge.from.at[1] + 1
      )
      const side = crowded ? -1 : 1
      const x = a.x + side * (NODE_W / 2)
      return {
        edge,
        d: `M ${x + side * 2} ${a.y - 8} C ${x + side * 36} ${a.y - 26}, ${x + side * 36} ${a.y + 26}, ${x + side * 4} ${a.y + 8}`,
        label: settle(edge.events, [
          {
            x: x + side * 34,
            y: a.y,
            anchor: crowded ? "end" : "start",
            grow: "center",
          },
        ]),
      }
    }

    const b = centerOf(edge.to)
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
    let normal = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length }
    const blocked = machine.states.some(
      (item) =>
        item.id !== edge.from.id &&
        item.id !== edge.to.id &&
        distanceToSegment(centerOf(item), a, b) < NODE_H
    )
    const reverse = keys.has(`${edge.to.id}->${edge.from.id}`)
    if (!reverse && Math.abs(normal.x) > Math.abs(normal.y) && normal.x < 0) {
      normal = { x: -normal.x, y: -normal.y }
    }
    const bend = blocked ? 46 : reverse ? 14 : 0
    const control = { x: mid.x + normal.x * bend, y: mid.y + normal.y * bend }
    const start = edgeOfBox(a, bend ? control : b)
    const end = edgeOfBox(b, bend ? control : a)
    const pointAt = (t: number) => ({
      x: (1 - t) ** 2 * start.x + 2 * t * (1 - t) * control.x + t ** 2 * end.x,
      y: (1 - t) ** 2 * start.y + 2 * t * (1 - t) * control.y + t ** 2 * end.y,
    })
    const away = { x: -normal.x, y: -normal.y }
    const sides = bend ? [normal] : [normal, away]
    const candidates = [0.5, 0.38, 0.62, 0.28, 0.72].flatMap((t) =>
      sides.map((side) => spotBeside(pointAt(t), side, 6))
    )
    if (bend) {
      candidates.push(...[0.5, 0.35, 0.65].map((t) => spotBeside(pointAt(t), away, 6)))
    }

    return {
      edge,
      d: `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
      label: settle(edge.events, candidates),
    }
  })
}

function Diagram({
  machine,
  state,
  last,
  hoveredEdgeKey,
  hoveredTargetId,
  onTake,
  onSelectState,
}: {
  machine: Machine
  state: string
  last: MachineTransition | null
  hoveredEdgeKey: string | null
  hoveredTargetId: string | null
  onTake?: (transition: MachineTransition) => void
  onSelectState?: (stateId: string) => void
}) {
  const arrow = useId().replace(/:/g, "")
  const cols = Math.max(...machine.states.map((item) => item.at[1])) + 1
  const rows = Math.max(...machine.states.map((item) => item.at[0])) + 1
  const placed = useMemo(() => place(machine, edgesOf(machine)), [machine])
  let minX = 0
  let maxX = cols * CELL_W
  for (const { edge, label } of placed) {
    const wide = Math.max(...edge.events.map((event) => event.length)) * CHAR_W
    const left =
      label.anchor === "start" ? 0 : label.anchor === "end" ? wide : wide / 2
    minX = Math.min(minX, label.x - left - 6)
    maxX = Math.max(maxX, label.x - left + wide + 6)
  }
  const width = maxX - minX
  const height = rows * CELL_H + TOP
  const lastKey = last ? `${last.from}->${last.to}` : null
  const initial = machine.states.find((item) => item.id === machine.initial)
  const start = initial ? centerOf(initial) : null
  const transition = `stroke ${duration.standard}ms ${ease.standard}, fill ${duration.standard}ms ${ease.standard}, opacity ${duration.standard}ms ${ease.standard}`

  return (
    <svg
      aria-label={`${machine.title} state diagram`}
      className="w-full select-none"
      role="img"
      style={{ maxWidth: width }}
      viewBox={`${minX} 0 ${width} ${height}`}
    >
      <defs>
        <marker
          id={`${arrow}-tip`}
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          markerWidth="8"
          orient="auto"
          refX="7"
          refY="4"
          viewBox="0 0 8 8"
        >
          <path d="M 0 0 L 8 4 L 0 8 z" fill="context-stroke" />
        </marker>
      </defs>

      {start ? (
        <g>
          <circle
            cx={start.x}
            cy={start.y - NODE_H / 2 - 20}
            fill="var(--muted-foreground)"
            r={3.5}
          />
          <line
            markerEnd={`url(#${arrow}-tip)`}
            stroke="var(--muted-foreground)"
            strokeWidth={1.25}
            x1={start.x}
            x2={start.x}
            y1={start.y - NODE_H / 2 - 16}
            y2={start.y - NODE_H / 2 - 3}
          />
        </g>
      ) : null}

      {placed.map(({ edge, d, label }) => {
        const outgoing = edge.from.id === state
        const taken = edge.key === lastKey
        const hovered = edge.key === hoveredEdgeKey
        const stroke =
          hovered || taken
            ? "var(--foreground)"
            : outgoing
              ? "var(--muted-foreground)"
              : "color-mix(in oklab, var(--muted-foreground) 32%, transparent)"
        const clickable = outgoing && onTake && edge.transitions.length === 1
        const fire = () => {
          const only = edge.transitions[0]
          if (clickable && only) onTake(only)
        }
        return (
          <g className={clickable ? "cursor-pointer" : undefined} key={edge.key} onClick={fire}>
            <path
              d={d}
              fill="none"
              markerEnd={`url(#${arrow}-tip)`}
              stroke={stroke}
              strokeDasharray={edge.timed ? "3.5 2.5" : undefined}
              strokeWidth={hovered || taken ? 1.85 : 1.25}
              style={{ transition }}
            />
            <Label
              anchor={label.anchor}
              className={cn(
                "font-mono text-[9.5px] tracking-tight",
                hovered || taken || outgoing ? "fill-foreground" : "fill-muted-foreground",
                clickable && "cursor-pointer"
              )}
              grow={label.grow}
              lines={edge.events}
              x={label.x}
              y={label.y}
            />
          </g>
        )
      })}

      {machine.states.map((item) => {
        const center = centerOf(item)
        const current = item.id === state
        const isTarget = item.id === hoveredTargetId && !current
        const interactive = Boolean(onSelectState)
        const handleKey = (event: ReactKeyboardEvent<SVGGElement>) => {
          if (!onSelectState) return
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            onSelectState(item.id)
          }
        }
        return (
          <g
            aria-label={interactive ? `Inspect ${item.label} state` : undefined}
            className={interactive ? "cursor-pointer outline-none" : undefined}
            key={item.id}
            onClick={interactive ? () => onSelectState?.(item.id) : undefined}
            onKeyDown={interactive ? handleKey : undefined}
            role={interactive ? "button" : undefined}
            tabIndex={interactive ? 0 : undefined}
          >
            {current || isTarget ? (
              <rect
                fill="none"
                height={NODE_H + 6}
                opacity={current ? 0.22 : 0.45}
                rx={12}
                stroke="var(--foreground)"
                strokeDasharray={isTarget ? "3 2" : undefined}
                strokeWidth={1.25}
                style={{ transition }}
                width={NODE_W + 6}
                x={center.x - NODE_W / 2 - 3}
                y={center.y - NODE_H / 2 - 3}
              />
            ) : null}
            <rect
              fill={current ? "var(--foreground)" : "var(--muted)"}
              height={NODE_H}
              rx={10}
              stroke={
                current || isTarget
                  ? "var(--foreground)"
                  : "var(--border)"
              }
              strokeWidth={isTarget ? 1.5 : 1}
              style={{ transition }}
              width={NODE_W}
              x={center.x - NODE_W / 2}
              y={center.y - NODE_H / 2}
            />
            <text
              className={cn(
                "text-xs font-medium",
                current ? "fill-background" : "fill-foreground"
              )}
              dominantBaseline="central"
              style={{ transition }}
              textAnchor="middle"
              x={center.x}
              y={center.y}
            >
              {item.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function GroupCornerIcon() {
  return (
    <svg
      aria-hidden
      className="size-3 shrink-0 text-muted-foreground/70"
      fill="none"
      viewBox="0 0 12 12"
    >
      <path
        d="M2.5 2v4.5a1 1 0 0 0 1 1h6m0 0L7.25 5.25M9.5 7.5 7.25 9.75"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.25"
      />
    </svg>
  )
}

function GroupedStateSwitcher({
  machine,
  state,
  reachableIds,
  onSelectState,
}: {
  machine: Machine
  state: string
  reachableIds: Set<string>
  onSelectState: (stateId: string) => void
}) {
  const headingPrefix = useId()
  const groups = useMemo(() => {
    const map = new Map<string, MachineState[]>()
    for (const item of machine.states) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [machine.states])

  const orderedIds = useMemo(
    () => groups.flatMap(([, items]) => items.map((item) => item.id)),
    [groups]
  )

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const index = orderedIds.indexOf(state)
    if (index === -1) return
    let nextIndex = -1
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % orderedIds.length
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + orderedIds.length) % orderedIds.length
    } else if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = orderedIds.length - 1
    } else {
      return
    }
    event.preventDefault()
    const nextId = orderedIds[nextIndex]
    if (nextId) onSelectState(nextId)
  }

  return (
    <div
      aria-label={`${machine.title} states`}
      className="flex flex-col gap-2.5"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          States ({machine.states.length})
        </span>
        <span className="hidden text-[11px] text-muted-foreground/80 sm:inline">
          Click any state or use arrow keys to inspect
        </span>
      </div>

      {/* Compact select on narrow viewports */}
      <div className="sm:hidden">
        <label className="sr-only" htmlFor={`${headingPrefix}-select`}>
          Select state to inspect
        </label>
        <select
          className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          id={`${headingPrefix}-select`}
          onChange={(event) => onSelectState(event.target.value)}
          value={state}
        >
          {groups.map(([group, items]) => (
            <optgroup key={group} label={group}>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Grouped state pills on desktop/tablet */}
      <div className="hidden flex-wrap gap-x-4 gap-y-2.5 sm:flex">
        {groups.map(([group, items], groupIndex) => {
          const groupId = `${headingPrefix}-group-${groupIndex}`
          return (
            <div
              aria-labelledby={groupId}
              className="flex flex-col gap-1.5"
              key={group}
              role="group"
            >
              <span
                className="flex items-center gap-1 text-[11px] font-medium tracking-wide text-muted-foreground/85"
                id={groupId}
              >
                <GroupCornerIcon />
                {group}
              </span>
              <div className="flex flex-wrap gap-1">
                {items.map((item) => {
                  const active = item.id === state
                  const reachable = reachableIds.has(item.id)
                  return (
                    <button
                      aria-pressed={active}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium outline-none",
                        "transition-colors duration-(--duration-fast) ease-(--ease-standard)",
                        "focus-visible:ring-2 focus-visible:ring-ring/50",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : reachable
                            ? "border-border bg-card text-foreground hover:bg-hover"
                            : "border-border/60 bg-muted/40 text-muted-foreground hover:border-border hover:bg-hover hover:text-foreground"
                      )}
                      key={item.id}
                      onClick={() => onSelectState(item.id)}
                      type="button"
                    >
                      {reachable && !active ? (
                        <span
                          aria-hidden
                          className="size-1.5 shrink-0 rounded-full bg-foreground/45"
                        />
                      ) : null}
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function StateMachineView({
  machine,
  state,
  last,
  history,
  pinned,
  onTake,
  onSelectState,
  onReset,
  onResume,
  children,
}: {
  machine: Machine
  state: string
  last: MachineTransition | null
  history?: HistoryEntry[]
  pinned?: boolean
  /** Trigger an outgoing transition. */
  onTake?: (transition: MachineTransition) => void
  /** Jump directly to inspect any state (and sync the live preview). */
  onSelectState?: (stateId: string) => void
  onReset?: () => void
  /** Resume a paused timed transition when pinned on a transient state. */
  onResume?: () => void
  /** Live preview driven by, and driving, the machine. */
  children?: ReactNode
}) {
  const [hoveredTransition, setHoveredTransition] = useState<MachineTransition | null>(null)
  const [tableFilter, setTableFilter] = useState<"all" | "outgoing">("all")
  const [copied, setCopied] = useState(false)

  const current = machine.states.find((item) => item.id === state)
  const outgoing = useMemo(
    () => machine.transitions.filter((item) => item.from === state),
    [machine.transitions, state]
  )
  const reachableIds = useMemo(
    () => new Set(outgoing.map((item) => item.to)),
    [outgoing]
  )
  const autoOutgoing = useMemo(
    () => outgoing.find((item) => item.after !== undefined),
    [outgoing]
  )
  const hasTimedEdges = useMemo(
    () => machine.transitions.some((item) => item.after !== undefined),
    [machine.transitions]
  )
  const labelOf = (id: string) =>
    machine.states.find((item) => item.id === id)?.label ?? id

  const hoveredEdgeKey = hoveredTransition
    ? `${hoveredTransition.from}->${hoveredTransition.to}`
    : null
  const hoveredTargetId = hoveredTransition ? hoveredTransition.to : null

  const filteredTransitions =
    tableFilter === "outgoing" ? outgoing : machine.transitions

  const copyStateLink = async () => {
    try {
      const url = new URL(window.location.href)
      url.searchParams.set("machine", machine.id)
      url.searchParams.set("state", state)
      url.hash = url.pathname === "/state-machines" ? machine.id : "states"
      window.history.replaceState(null, "", url.toString())
      await navigator.clipboard.writeText(url.toString())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard may be unavailable in restricted contexts; URL query still updates.
    }
  }

  return (
    <Elevated className="flex flex-col gap-4 rounded-2xl p-4 sm:p-5" offset={2} shadowLevel={2}>
      {/* Live component stage */}
      {children ? (
        <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-4 py-5">
          {children}
        </div>
      ) : null}

      {/* Grouped state switcher (URL-linkable, keyboard-navigable) */}
      {onSelectState ? (
        <GroupedStateSwitcher
          machine={machine}
          onSelectState={onSelectState}
          reachableIds={reachableIds}
          state={state}
        />
      ) : null}

      {/* Interactive SVG state graph */}
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-card px-3 py-3">
        <Diagram
          hoveredEdgeKey={hoveredEdgeKey}
          hoveredTargetId={hoveredTargetId}
          last={last}
          machine={machine}
          onSelectState={onSelectState}
          onTake={onTake}
          state={state}
        />
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground/80">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-px w-4 bg-foreground/60" />
            Event transition
          </span>
          {hasTimedEdges ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-px w-4 border-t border-dashed border-foreground/60" />
              Timed auto-transition
            </span>
          ) : null}
          {onSelectState ? <span>Click a node to inspect</span> : null}
        </div>
      </div>

      {/* State inspector */}
      <div className="flex flex-col gap-3 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {current?.label}
            </span>
            {current?.group ? (
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {current.group}
              </span>
            ) : null}
            {state === machine.initial ? (
              <span className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                initial
              </span>
            ) : null}
            {pinned && autoOutgoing ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                <ClockIcon className="size-3" />
                Held for inspection
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            {pinned && autoOutgoing && onResume ? (
              <Button onClick={onResume} size="xs" variant="outlined">
                <PlayIcon className="size-3" data-icon="inline-start" />
                Play {autoOutgoing.after}ms
              </Button>
            ) : null}
            <Button
              aria-label={`Copy link to ${current?.label ?? state} state`}
              onClick={copyStateLink}
              size="xs"
              variant="ghost"
            >
              {copied ? (
                <CheckIcon className="size-3" data-icon="inline-start" />
              ) : (
                <LinkIcon className="size-3" data-icon="inline-start" />
              )}
              {copied ? "Copied" : "Copy link"}
            </Button>
            {onReset ? (
              <Button
                aria-label="Reset state machine"
                onClick={onReset}
                size="xs"
                variant="ghost"
              >
                <ArrowPathIcon className="size-3" data-icon="inline-start" />
                Reset
              </Button>
            ) : null}
          </div>
        </div>

        <p className="text-sm text-muted-foreground">{current?.detail}</p>

        {/* DOM, ARIA, Focus, and Visual specification */}
        {current && (current.attributes.length > 0 || current.focus || current.visual) ? (
          <div className="flex flex-col gap-2.5 rounded-lg border border-border/70 bg-muted/30 p-3 text-xs">
            {current.attributes.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-muted-foreground">
                  DOM &amp; ARIA contract
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {current.attributes.map((attr) => (
                    <code
                      className="rounded-sm border border-border/80 bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                      key={attr}
                    >
                      {attr}
                    </code>
                  ))}
                </div>
              </div>
            ) : null}
            {current.focus || current.visual ? (
              <dl className="grid gap-1.5 border-t border-border/60 pt-2 sm:grid-cols-2 sm:gap-3">
                {current.focus ? (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[11px] font-medium text-muted-foreground">Focus &amp; input</dt>
                    <dd className="text-foreground/90">{current.focus}</dd>
                  </div>
                ) : null}
                {current.visual ? (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[11px] font-medium text-muted-foreground">Visual &amp; motion</dt>
                    <dd className="text-foreground/90">{current.visual}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>
        ) : null}

        {/* Outgoing transitions from current state */}
        {outgoing.length > 0 ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              From {current?.label} ({outgoing.length})
            </span>
            <div className="flex flex-col gap-1.5">
              {outgoing.map((item) => {
                const interactive = Boolean(onTake)
                return (
                  <button
                    className={cn(
                      "group/tr flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-border/70 bg-card px-3 py-2 text-left text-xs outline-none",
                      "transition-colors duration-(--duration-fast) ease-(--ease-standard)",
                      interactive
                        ? "cursor-pointer hover:border-foreground/30 hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/50"
                        : "cursor-default"
                    )}
                    disabled={!interactive}
                    key={`${item.event}-${item.guard ?? ""}-${item.to}`}
                    onClick={() => onTake?.(item)}
                    onMouseEnter={() => setHoveredTransition(item)}
                    onMouseLeave={() => setHoveredTransition(null)}
                    title={item.detail}
                    type="button"
                  >
                    <span className="flex flex-wrap items-center gap-1.5">
                      <code className="font-mono font-medium text-foreground">
                        {item.event}
                      </code>
                      {item.guard ? (
                        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          [{item.guard}]
                        </span>
                      ) : null}
                      {item.after !== undefined ? (
                        <span className="inline-flex items-center gap-0.5 rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          <ClockIcon className="size-2.5" />
                          {item.after}ms
                        </span>
                      ) : null}
                      <ArrowRightIcon className="size-3 text-muted-foreground/70" />
                      <span className="font-medium text-foreground">
                        {labelOf(item.to)}
                      </span>
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {item.trigger}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {/* Last transition & breadcrumb trace */}
        <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {last ? (
              <>
                <code className="font-mono text-foreground">{last.event}</code>
                {last.guard ? ` [${last.guard}]` : ""}
                {" took "}
                <span className="text-foreground">{labelOf(last.from)}</span>
                {" to "}
                <span className="text-foreground">{labelOf(last.to)}</span>
                {". "}
                {last.detail}
                {last.effect ? ` ${last.effect}` : ""}
              </>
            ) : (
              <>
                Starts in <span className="text-foreground">{labelOf(machine.initial)}</span>.
                Interact with the preview, pick any state above, or trigger an outgoing event.
              </>
            )}
          </p>
          {history && history.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground/85">
              <span className="mr-1 font-medium">Trace:</span>
              <span>{labelOf(history[0].from)}</span>
              {history.map((entry, idx) => (
                <span className="inline-flex items-center gap-1" key={`${entry.to}-${idx}`}>
                  <ArrowRightIcon className="size-2.5 text-muted-foreground/60" />
                  <span className={idx === history.length - 1 ? "font-medium text-foreground" : undefined}>
                    {labelOf(entry.to)}
                  </span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Filterable transition reference matrix */}
      <details className="group text-sm">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-xs text-muted-foreground select-none [&::-webkit-details-marker]:hidden">
          <ChevronRightIcon className="size-3.5 transition-transform duration-(--duration-fast) ease-(--ease-standard) group-open:rotate-90" />
          Transition table ({machine.transitions.length})
        </summary>
        <div className="flex flex-col gap-2.5 pt-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                ["all", `All (${machine.transitions.length})`],
                ["outgoing", `From ${current?.label ?? state} (${outgoing.length})`],
              ] as const
            ).map(([mode, label]) => (
              <button
                aria-pressed={tableFilter === mode}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors duration-(--duration-fast)",
                  tableFilter === mode
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-hover hover:text-foreground"
                )}
                key={mode}
                onClick={() => setTableFilter(mode)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-1.5 pr-3 font-medium" scope="col">From</th>
                  <th className="py-1.5 pr-3 font-medium" scope="col">Event &amp; guard</th>
                  <th className="py-1.5 pr-3 font-medium" scope="col">Trigger</th>
                  <th className="py-1.5 pr-3 font-medium" scope="col">To</th>
                  <th className="py-1.5 font-medium" scope="col">Behavior &amp; effect</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransitions.map((item, index) => {
                  const isOutgoing = item.from === state
                  const canFire = isOutgoing && Boolean(onTake)
                  const canJump = !isOutgoing && Boolean(onSelectState)
                  return (
                    <tr
                      className={cn(
                        "border-b border-border/60 align-top transition-colors duration-(--duration-fast)",
                        isOutgoing ? "text-foreground" : "text-muted-foreground",
                        (canFire || canJump) && "cursor-pointer hover:bg-hover/70"
                      )}
                      key={`${item.from}-${item.event}-${item.guard ?? ""}-${item.to}-${index}`}
                      onClick={() => {
                        if (canFire) onTake?.(item)
                        else if (canJump) onSelectState?.(item.from)
                      }}
                      onMouseEnter={() => setHoveredTransition(item)}
                      onMouseLeave={() => setHoveredTransition(null)}
                    >
                      <td className="py-1.5 pr-3 whitespace-nowrap">{labelOf(item.from)}</td>
                      <td className="py-1.5 pr-3 whitespace-nowrap">
                        <code className="font-mono">{item.event}</code>
                        {item.guard ? (
                          <span className="block text-[11px] text-muted-foreground">
                            [{item.guard}]
                          </span>
                        ) : null}
                      </td>
                      <td className="py-1.5 pr-3 text-muted-foreground">{item.trigger}</td>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{labelOf(item.to)}</td>
                      <td className="py-1.5">
                        {item.detail}
                        {item.effect ? (
                          <span className="block text-[11px] text-muted-foreground">
                            {item.effect}
                          </span>
                        ) : null}
                        {item.after !== undefined ? (
                          <span className="block font-mono text-[10px] text-muted-foreground">
                            auto after {item.after}ms
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </details>
    </Elevated>
  )
}

export function ManualMachine({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, take, select, reset, resume } = useMachine(machine)
  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    />
  )
}
