"use client"

import * as React from "react"
import {
  ArrowsRightLeftIcon,
  ArrowUturnLeftIcon,
  CheckIcon,
  SparklesIcon,
  TrashIcon,
} from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { chartPalette, chartTokens } from "@/lib/chart-palette"
import { cn } from "@/lib/utils"

const labels: Record<(typeof chartPalette)[number], string> = {
  blue: "Live",
  sand: "Queued",
  terracotta: "At risk",
  plum: "Review",
  sage: "Healthy",
  amber: "Warning",
}

export function BadgeDemo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>Draft</Badge>
        {chartPalette.map((color) => (
          <Badge color={color} key={color}>
            {labels[color]}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="lg">Draft</Badge>
        {chartPalette.map((color) => (
          <Badge color={color} key={color} size="lg">
            {labels[color]}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge color="sage">
          <CheckIcon aria-hidden="true" />
          Approved
        </Badge>
        <Badge color="blue">
          Synced
          <SparklesIcon aria-hidden="true" />
        </Badge>
        <Badge aria-label="Approved" color="sage">
          <CheckIcon aria-hidden="true" />
        </Badge>
        <Badge color="plum" size="lg">
          <CheckIcon aria-hidden="true" />
          Review ready
        </Badge>
        <Badge aria-label="Featured" color="plum" size="lg">
          <SparklesIcon aria-hidden="true" />
        </Badge>
      </div>
    </div>
  )
}

type SpacingMode = "compensated" | "naive"
type SelectedPart = "icon" | "label" | null
type DragKind = "py" | "px" | "r" | "reorder" | null

type BoxRect = {
  left: number
  top: number
  width: number
  height: number
}

type MeasuredBadge = {
  width: number
  height: number
  radius: number
  icon: BoxRect | null
  label: BoxRect | null
}

type CompositionSnapshot = {
  showIcon: boolean
  showLabel: boolean
  iconSide: "start" | "end"
}

const DEFAULT_PY = 8
const DEFAULT_PX = 16
const MIN_PY = 2
const MAX_PY = 24
const MIN_PX = 4
const MAX_PX = 36
const ONE_MINUS_PI_OVER_4 = 1 - Math.PI / 4

const MODE_OPTIONS = [
  { value: "compensated", label: "π-compensated" },
  { value: "naive", label: "Naive (fixed padding)" },
] as const

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function formatPx(value: number) {
  const rounded = Math.round(value)
  return Math.abs(value - rounded) < 0.05 ? `${rounded}` : value.toFixed(1)
}

function roundInt(value: number) {
  return Math.round(value)
}

function computeCornerCutoutPath(
  width: number,
  r: number,
  side: "left" | "right",
) {
  const radius = Math.max(0, r)
  if (radius < 0.5) return ""
  if (side === "right") {
    return `M ${width - radius} 0 L ${width} 0 L ${width} ${radius} A ${radius} ${radius} 0 0 0 ${width - radius} 0 Z`
  }
  return `M ${radius} 0 L 0 0 L 0 ${radius} A ${radius} ${radius} 0 0 1 ${radius} 0 Z`
}

export function BadgePillSpacingDemo() {
  const [py, setPy] = React.useState(DEFAULT_PY)
  const [px, setPx] = React.useState(DEFAULT_PX)
  const [radiusOverride, setRadiusOverride] = React.useState<number | null>(null)
  const [mode, setMode] = React.useState<SpacingMode>("compensated")
  const [showIcon, setShowIcon] = React.useState(true)
  const [showLabel, setShowLabel] = React.useState(true)
  const [iconSide, setIconSide] = React.useState<"start" | "end">("start")
  const [selected, setSelected] = React.useState<SelectedPart>(null)
  const [history, setHistory] = React.useState<CompositionSnapshot[]>([])
  const [activeDrag, setActiveDrag] = React.useState<DragKind>(null)
  const [reorderOffsetX, setReorderOffsetX] = React.useState(0)
  const [measured, setMeasured] = React.useState<MeasuredBadge | null>(null)

  const stageRef = React.useRef<HTMLDivElement>(null)
  const badgeRef = React.useRef<HTMLSpanElement>(null)
  const iconRef = React.useRef<HTMLSpanElement>(null)
  const labelRef = React.useRef<HTMLSpanElement>(null)

  const dragStartRef = React.useRef<{
    clientX: number
    clientY: number
    py: number
    px: number
    r: number
    pill: number
    badgeCenterX: number
    didMove: boolean
  } | null>(null)

  const measure = React.useCallback(() => {
    const badgeEl = badgeRef.current
    if (!badgeEl) return
    const badgeRect = badgeEl.getBoundingClientRect()
    const computed = window.getComputedStyle(badgeEl)
    const radius = parseFloat(computed.borderTopLeftRadius) || 0

    const readChild = (el: HTMLElement | null): BoxRect | null => {
      if (!el) return null
      const rect = el.getBoundingClientRect()
      return {
        left: rect.left - badgeRect.left,
        top: rect.top - badgeRect.top,
        width: rect.width,
        height: rect.height,
      }
    }

    setMeasured({
      width: badgeRect.width,
      height: badgeRect.height,
      radius,
      icon: showIcon ? readChild(iconRef.current) : null,
      label: showLabel ? readChild(labelRef.current) : null,
    })
  }, [showIcon, showLabel])

  React.useLayoutEffect(() => {
    measure()
    const badgeEl = badgeRef.current
    if (!badgeEl || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => measure())
    observer.observe(badgeEl)
    return () => observer.disconnect()
  }, [measure, py, px, radiusOverride, mode, showIcon, showLabel, iconSide])

  const pushSnapshot = React.useCallback(() => {
    setHistory((prev) => [...prev.slice(-19), { showIcon, showLabel, iconSide }])
  }, [showIcon, showLabel, iconSide])

  const undo = React.useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev
      const last = prev[prev.length - 1]
      setShowIcon(last.showIcon)
      setShowLabel(last.showLabel)
      setIconSide(last.iconSide)
      setSelected(null)
      return prev.slice(0, -1)
    })
  }, [])

  const deletePart = React.useCallback(
    (part: "icon" | "label") => {
      if (part === "icon" && !showLabel) return
      if (part === "label" && !showIcon) return
      pushSnapshot()
      if (part === "icon") {
        setShowIcon(false)
      } else {
        setShowLabel(false)
      }
      setSelected(null)
    },
    [pushSnapshot, showIcon, showLabel],
  )

  const restorePart = React.useCallback(
    (part: "icon" | "label") => {
      pushSnapshot()
      if (part === "icon") setShowIcon(true)
      else setShowLabel(true)
    },
    [pushSnapshot],
  )

  const handleReset = React.useCallback(() => {
    setPy(DEFAULT_PY)
    setPx(DEFAULT_PX)
    setRadiusOverride(null)
    setMode("compensated")
    setShowIcon(true)
    setShowLabel(true)
    setIconSide("start")
    setSelected(null)
    setHistory([])
  }, [])

  // Keyboard Delete/Backspace and Cmd/Ctrl+Z when the interactive canvas or a part is focused.
  const handleStageKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        if (history.length > 0) {
          event.preventDefault()
          undo()
        }
        return
      }
      if ((event.key === "Delete" || event.key === "Backspace") && selected) {
        event.preventDefault()
        deletePart(selected)
        return
      }
      if (event.key === "Escape") {
        setSelected(null)
      }
    },
    [deletePart, history.length, selected, undo],
  )

  const pillRadius = measured ? measured.height / 2 : py + 11
  const effectiveR =
    radiusOverride === null ? pillRadius : clamp(radiusOverride, 0, pillRadius)

  // Drag handlers for --py (top edge), --px (right edge), and --r (top-right corner handle).
  const startEdgeDrag = (
    kind: "py" | "px" | "r",
    event: React.PointerEvent<HTMLElement>,
  ) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    setActiveDrag(kind)
    setSelected(null)
    dragStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      py,
      px,
      r: effectiveR,
      pill: pillRadius,
      badgeCenterX: 0,
      didMove: false,
    }
  }

  const moveEdgeDrag = (
    kind: "py" | "px" | "r",
    event: React.PointerEvent<HTMLElement>,
  ) => {
    const start = dragStartRef.current
    if (!start || activeDrag !== kind) return
    const dx = event.clientX - start.clientX
    const dy = event.clientY - start.clientY

    if (kind === "py") {
      // Dragging the top edge upward increases --py; downward decreases --py.
      const nextPy = clamp(Math.round(start.py - dy), MIN_PY, MAX_PY)
      setPy(nextPy)
    } else if (kind === "px") {
      // Dragging the right edge outward increases --px; inward decreases --px.
      const nextPx = clamp(Math.round(start.px + dx), MIN_PX, MAX_PX)
      setPx(nextPx)
    } else if (kind === "r") {
      // Dragging right shrinks --r toward 0px; dragging left expands back to var(--pill).
      const rawR = clamp(Math.round(start.r - dx), 0, Math.round(start.pill))
      if (rawR >= Math.round(start.pill) - 1) {
        setRadiusOverride(null)
      } else {
        setRadiusOverride(rawR)
      }
    }
  }

  const endEdgeDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragStartRef.current = null
    setActiveDrag(null)
  }

  // Click to select icon, or drag icon horizontally across the label to swap DOM order.
  const reorderCleanupRef = React.useRef<(() => void) | null>(null)

  React.useEffect(() => {
    return () => {
      reorderCleanupRef.current?.()
    }
  }, [])

  const handleIconPointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    event.preventDefault()
    event.stopPropagation()
    stageRef.current?.focus({ preventScroll: true })
    setSelected("icon")
    if (!showLabel) return

    reorderCleanupRef.current?.()
    const badgeRect = badgeRef.current?.getBoundingClientRect()
    const startX = event.clientX
    const badgeCenterX = badgeRect
      ? badgeRect.left + badgeRect.width / 2
      : startX
    const startSide = iconSide
    let didMove = false

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      if (!didMove && Math.abs(dx) > 4) {
        didMove = true
        setActiveDrag("reorder")
      }
      if (didMove) {
        setReorderOffsetX(dx)
      }
    }

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleUp)
      reorderCleanupRef.current = null
    }

    const handleUp = (upEvent: PointerEvent) => {
      cleanup()
      if (didMove) {
        const targetSide: "start" | "end" =
          upEvent.clientX >= badgeCenterX ? "end" : "start"
        if (targetSide !== startSide) {
          pushSnapshot()
          setIconSide(targetSide)
        }
      }
      setActiveDrag(null)
      setReorderOffsetX(0)
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleUp)
    reorderCleanupRef.current = cleanup
  }

  const badgeStyle = {
    "--py": `${py}px`,
    "--px": `${px}px`,
    ...(radiusOverride !== null ? { "--r": `${radiusOverride}px` } : {}),
  } as React.CSSProperties

  const naiveChildStyle =
    mode === "naive" ? ({ "--edge": "0px" } as React.CSSProperties) : undefined

  const iconEl = showIcon ? (
    <span
      aria-label="Badge icon (click to select, drag across label to reorder)"
      className={cn(
        "cursor-grab touch-none select-none active:cursor-grabbing",
        activeDrag === "reorder" && "opacity-25",
      )}
      data-slot="badge-icon"
      onPointerDown={handleIconPointerDown}
      ref={iconRef}
      style={naiveChildStyle}
    >
      <CheckIcon aria-hidden="true" />
    </span>
  ) : null

  const labelEl = showLabel ? (
    <span
      className="cursor-pointer select-none"
      data-slot="badge-label"
      onPointerDown={(event) => {
        event.stopPropagation()
        stageRef.current?.focus({ preventScroll: true })
        setSelected("label")
      }}
      ref={labelRef}
      style={naiveChildStyle}
    >
      Approve
    </span>
  ) : null

  const orderedChildren =
    iconSide === "start" ? (
      <>
        {iconEl}
        {labelEl}
      </>
    ) : (
      <>
        {labelEl}
        {iconEl}
      </>
    )

  // Live optical calculations from the measured DOM.
  const W = measured?.width ?? 120
  const H = measured?.height ?? py * 2 + 22
  const r = Math.min(measured?.radius ?? effectiveR, H / 2)
  const pill = H / 2
  const lostWidth = pill > 0 ? r * ONE_MINUS_PI_OVER_4 * (r / pill) : 0
  const iconEdgePx = py - px
  const labelEdgePx = lostWidth

  const iconBox = measured?.icon ?? null
  const labelBox = measured?.label ?? null

  // Dimension bracket segments derived from the actual rendered children.
  const leftChild =
    showIcon && showLabel
      ? iconSide === "start"
        ? iconBox
        : labelBox
      : iconBox ?? labelBox
  const rightChild =
    showIcon && showLabel
      ? iconSide === "start"
        ? labelBox
        : iconBox
      : iconBox ?? labelBox

  const leftPad = leftChild ? Math.max(0, leftChild.left) : px
  const rightPad = rightChild ? Math.max(0, W - (rightChild.left + rightChild.width)) : px
  const gapPx =
    showIcon && showLabel && leftChild && rightChild
      ? Math.max(0, rightChild.left - (leftChild.left + leftChild.width))
      : 0

  // Concentricity & optical space status.
  const iconOuterDist = iconBox
    ? !showLabel
      ? iconBox.left
      : iconSide === "start"
        ? iconBox.left
        : W - (iconBox.left + iconBox.width)
    : py
  const iconIsConcentric = Math.abs(iconOuterDist - py) < 0.75

  const labelOuterSides: Array<"left" | "right"> = !showLabel
    ? []
    : !showIcon
      ? ["left", "right"]
      : iconSide === "start"
        ? ["right"]
        : ["left"]

  const primaryLabelSide: "left" | "right" | null =
    labelOuterSides.length === 0
      ? null
      : labelOuterSides.includes("right")
        ? "right"
        : "left"

  const primaryLabelPhysical =
    primaryLabelSide === "right"
      ? rightPad
      : primaryLabelSide === "left"
        ? leftPad
        : px
  const primaryLabelOptical = primaryLabelPhysical - lostWidth
  const opticalMatches = Math.abs(primaryLabelOptical - px) < 0.75

  // Side-by-side comparison readouts (always show naive vs compensated live).
  const naiveOptical = Math.max(0, px - lostWidth)
  const compensatedLabelPhysical = px + lostWidth
  const isDirty =
    py !== DEFAULT_PY ||
    px !== DEFAULT_PX ||
    radiusOverride !== null ||
    mode !== "compensated" ||
    !showIcon ||
    !showLabel ||
    iconSide !== "start"

  const rCodeValue = radiusOverride === null ? "var(--pill)" : `${radiusOverride}px`

  const liveCode = `[data-slot="badge"] {
  --py: ${py}px;
  --px: ${px}px;
  --pill: calc(var(--py) + 0.5lh); /* ${formatPx(pill)}px */
  --r: ${rCodeValue};${radiusOverride !== null ? ` /* pill: ${formatPx(pill)}px */` : ""}
  padding: var(--py) var(--px);
  gap: max(var(--py), var(--px) - (1lh - 1cap) / 2);
  border-radius: var(--r);
}

[data-slot="badge"] > :first-child { margin-inline-start: var(--edge); }
[data-slot="badge"] > :last-child  { margin-inline-end: var(--edge); }

/* Icon child */
[data-slot="badge"] > svg {
  width: 1lh; height: 1lh;
  --edge: calc(var(--py) - var(--px)); /* ${formatPx(iconEdgePx)}px → ${py}px all around */
}

/* Label child */
[data-slot="badge"] > [data-slot="badge-label"] {
  --edge: calc(var(--r) * (1 - pi / 4) * var(--r) / var(--pill)); /* ${formatPx(labelEdgePx)}px */
}`

  const hatchPatternId = React.useId()
  const pillClipId = React.useId()

  // Corner handle x coordinate along top edge (clamped for easy grabbing at r = 0).
  const cornerHandleX = clamp(W - r, W - pill, W - 4)

  return (
    <PlaygroundFigure code={liveCode}>
      <div
        aria-label="Interactive pill spacing canvas"
        className={cn(
          chartTokens,
          "relative flex min-h-80 flex-col items-center justify-center overflow-hidden px-6 py-16 outline-none select-none",
        )}
        onKeyDown={handleStageKeyDown}
        onPointerDown={() => setSelected(null)}
        ref={stageRef}
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in oklab, var(--foreground) 14%, transparent) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
        tabIndex={0}
      >
        {/* Subtle interaction hints along top-left & selection chip along top-right */}
        <div className="pointer-events-none absolute inset-x-4 top-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>
            Drag edges (<code>--py</code>, <code>--px</code>), amber dot (
            <code>--r</code>), drag icon to reorder, or click + Delete
          </span>
          {selected ? (
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border bg-surface-3/95 px-2.5 py-0.5 text-foreground shadow-surface-1 backdrop-blur-xs">
              <span className="capitalize">{selected} selected</span>
              <button
                className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-medium text-(--bc-terracotta-text) hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                disabled={
                  (selected === "icon" && !showLabel) ||
                  (selected === "label" && !showIcon)
                }
                onClick={(event) => {
                  event.stopPropagation()
                  deletePart(selected)
                }}
                onPointerDown={(event) => event.stopPropagation()}
                type="button"
              >
                <TrashIcon aria-hidden="true" className="size-3" />
                Delete
              </button>
            </div>
          ) : null}
        </div>

        {/* Badge + coordinate-aligned SVG measurement overlays & direct-manipulation handles */}
        <div className="relative inline-flex items-center justify-center">
          <Badge
            className="text-base leading-[22px] font-medium text-foreground ring-1 ring-inset ring-foreground/15"
            ref={badgeRef}
            style={badgeStyle}
          >
            {orderedChildren}
          </Badge>

          {measured ? (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-visible"
              height={H}
              width={W}
            >
              <defs>
                <pattern
                  height="4"
                  id={hatchPatternId}
                  patternUnits="userSpaceOnUse"
                  width="4"
                >
                  <line
                    stroke="var(--bc-plum-edge-hover)"
                    strokeOpacity="0.45"
                    strokeWidth="1.25"
                    x1="0"
                    x2="4"
                    y1="2"
                    y2="2"
                  />
                </pattern>
                <clipPath id={pillClipId}>
                  <rect height={H} rx={r} ry={r} width={W} x={0} y={0} />
                </clipPath>
              </defs>

              {/* Optical space hatched bands + dashed average lines on label outer edge(s) */}
              {labelBox &&
                labelOuterSides.map((side) => {
                  const isRight = side === "right"
                  const bandX = isRight ? labelBox.left + labelBox.width : 0
                  const bandW = isRight
                    ? Math.max(0, W - bandX)
                    : Math.max(0, labelBox.left)
                  const optical = Math.max(0, bandW - lostWidth)
                  const avgX = isRight
                    ? bandX + optical
                    : Math.max(0, labelBox.left - optical)
                  const cutoutPath = computeCornerCutoutPath(W, r, side)
                  const showFullCallout = side === primaryLabelSide

                  return (
                    <g key={side}>
                      {/* Hatched optical space band inside the pill curve */}
                      <rect
                        clipPath={`url(#${pillClipId})`}
                        fill={`url(#${hatchPatternId})`}
                        height={H}
                        width={bandW}
                        x={bandX}
                        y={0}
                      />

                      {/* Shaded "area lost to curve" corner cutout */}
                      {cutoutPath ? (
                        <path
                          d={cutoutPath}
                          fill="var(--bc-amber)"
                          fillOpacity="0.85"
                          stroke="var(--bc-amber-edge-hover)"
                          strokeWidth="1"
                        />
                      ) : null}

                      {/* Dashed optical average line */}
                      <line
                        stroke="var(--bc-plum-edge-hover)"
                        strokeDasharray="3 3"
                        strokeWidth="1.25"
                        x1={avgX}
                        x2={avgX}
                        y1={-10}
                        y2={H + 10}
                      />

                      {/* Optical average label */}
                      <text
                        className="font-mono text-[10px] font-medium"
                        fill="var(--bc-plum-text)"
                        textAnchor="middle"
                        x={avgX}
                        y={-14}
                      >
                        avg {roundInt(optical)}
                      </text>

                      {/* Primary label optical space + lost-area annotation */}
                      {showFullCallout ? (
                        <g>
                          <text
                            className="text-[11px] font-medium"
                            fill={
                              opticalMatches
                                ? "var(--bc-sage-text)"
                                : "var(--bc-terracotta-text)"
                            }
                            textAnchor={isRight ? "start" : "end"}
                            x={isRight ? bandX : bandX + bandW}
                            y={-34}
                          >
                            {opticalMatches
                              ? `✓ Optical space ${roundInt(optical)}`
                              : `✕ Optical space ${roundInt(optical)}, not ${px}`}
                          </text>
                          {r >= 2 ? (
                            <text
                              className="font-mono text-[10px]"
                              fill="var(--bc-amber-text)"
                              textAnchor={isRight ? "start" : "end"}
                              x={isRight ? W + 10 : -10}
                              y={12}
                            >
                              {opticalMatches ? "same area · " : "cut by curve · "}
                              r×(1−π/4)={formatPx(lostWidth)}
                            </text>
                          ) : null}
                        </g>
                      ) : null}
                    </g>
                  )
                })}

              {/* Concentric circle guide on the icon */}
              {iconBox ? (
                <g>
                  {(() => {
                    const iconCx = iconBox.left + iconBox.width / 2
                    const iconCy = iconBox.top + iconBox.height / 2
                    const guideR = iconBox.height / 2 + py
                    const strokeColor = iconIsConcentric
                      ? "var(--bc-sage-edge-hover)"
                      : "var(--bc-terracotta-edge-hover)"
                    const textColor = iconIsConcentric
                      ? "var(--bc-sage-text)"
                      : "var(--bc-terracotta-text)"
                    const anchor =
                      !showLabel
                        ? "middle"
                        : iconSide === "start"
                          ? "end"
                          : "start"
                    const labelX =
                      !showLabel
                        ? iconCx
                        : iconSide === "start"
                          ? iconCx
                          : iconCx

                    return (
                      <>
                        <circle
                          cx={iconCx}
                          cy={iconCy}
                          fill="none"
                          r={guideR}
                          stroke={strokeColor}
                          strokeDasharray="3.5 3"
                          strokeWidth="1.5"
                        />
                        <text
                          className="text-[11px] font-medium"
                          fill={textColor}
                          textAnchor={anchor}
                          x={labelX}
                          y={-34}
                        >
                          {iconIsConcentric ? "✓ Concentric" : "✕ Off-center"}
                        </text>
                        <text
                          className="font-mono text-[10px]"
                          fill="var(--muted-foreground)"
                          textAnchor={anchor}
                          x={labelX}
                          y={-18}
                        >
                          {iconIsConcentric
                            ? `${py} all around`
                            : `${roundInt(iconOuterDist)} side vs ${py} top`}
                        </text>
                      </>
                    )
                  })()}
                </g>
              ) : null}

              {/* Selection ring for icon (design-tool bounding box + 4 corner handles) */}
              {selected === "icon" && iconBox ? (
                <g>
                  <rect
                    fill="none"
                    height={iconBox.height + 4}
                    stroke="var(--bc-blue-edge-hover)"
                    strokeWidth="1.25"
                    width={iconBox.width + 4}
                    x={iconBox.left - 2}
                    y={iconBox.top - 2}
                  />
                  {[
                    [iconBox.left - 2, iconBox.top - 2],
                    [iconBox.left + iconBox.width + 2, iconBox.top - 2],
                    [iconBox.left - 2, iconBox.top + iconBox.height + 2],
                    [
                      iconBox.left + iconBox.width + 2,
                      iconBox.top + iconBox.height + 2,
                    ],
                  ].map(([cx, cy], index) => (
                    <rect
                      fill="var(--bc-blue-edge-hover)"
                      height="5"
                      key={index}
                      width="5"
                      x={cx - 2.5}
                      y={cy - 2.5}
                    />
                  ))}
                </g>
              ) : null}

              {/* Selection highlight for label */}
              {selected === "label" && labelBox ? (
                <rect
                  fill="var(--bc-blue)"
                  fillOpacity="0.28"
                  height={labelBox.height + 4}
                  rx="3"
                  stroke="var(--bc-blue-edge-hover)"
                  strokeWidth="1"
                  width={labelBox.width + 6}
                  x={labelBox.left - 3}
                  y={labelBox.top - 2}
                />
              ) : null}

              {/* Bottom dimension brackets */}
              {(() => {
                const bracketY = H + 28
                const leaderTop = H + 4
                const leaderBottom = bracketY + 5
                const segments: Array<{
                  x1: number
                  x2: number
                  value: number
                }> = []

                if (leftChild) {
                  segments.push({ x1: 0, x2: leftChild.left, value: leftPad })
                }
                if (showIcon && showLabel && leftChild && rightChild) {
                  segments.push({
                    x1: leftChild.left + leftChild.width,
                    x2: rightChild.left,
                    value: gapPx,
                  })
                }
                if (rightChild) {
                  segments.push({
                    x1: rightChild.left + rightChild.width,
                    x2: W,
                    value: rightPad,
                  })
                }

                const guideXs = Array.from(
                  new Set(segments.flatMap((s) => [s.x1, s.x2])),
                )

                return (
                  <g>
                    {guideXs.map((gx, index) => (
                      <line
                        key={index}
                        stroke="var(--muted-foreground)"
                        strokeDasharray="2 2"
                        strokeOpacity="0.5"
                        strokeWidth="1"
                        x1={gx}
                        x2={gx}
                        y1={leaderTop}
                        y2={leaderBottom}
                      />
                    ))}
                    {segments.map((seg, index) => {
                      const midX = (seg.x1 + seg.x2) / 2
                      return (
                        <g key={index}>
                          <line
                            stroke="var(--foreground)"
                            strokeOpacity="0.7"
                            strokeWidth="1"
                            x1={seg.x1}
                            x2={seg.x2}
                            y1={bracketY}
                            y2={bracketY}
                          />
                          <line
                            stroke="var(--foreground)"
                            strokeOpacity="0.7"
                            strokeWidth="1"
                            x1={seg.x1}
                            x2={seg.x1}
                            y1={bracketY - 3}
                            y2={bracketY + 3}
                          />
                          <line
                            stroke="var(--foreground)"
                            strokeOpacity="0.7"
                            strokeWidth="1"
                            x1={seg.x2}
                            x2={seg.x2}
                            y1={bracketY - 3}
                            y2={bracketY + 3}
                          />
                          <text
                            className="font-mono text-[11px] font-medium"
                            fill="var(--foreground)"
                            textAnchor="middle"
                            x={midX}
                            y={bracketY + 15}
                          >
                            {roundInt(seg.value)}
                          </text>
                        </g>
                      )
                    })}
                  </g>
                )
              })()}
            </svg>
          ) : null}

          {/* Floating dragged icon ghost when reordering across the label */}
          {activeDrag === "reorder" && iconBox ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center justify-center border border-(--bc-blue-edge-hover) bg-surface-3/85 text-foreground shadow-surface-2"
              style={{
                left: iconBox.left - 2,
                top: iconBox.top - 2,
                width: iconBox.width + 4,
                height: iconBox.height + 4,
                transform: `translateX(${reorderOffsetX}px)`,
              }}
            >
              <CheckIcon className="size-[22px]" />
            </div>
          ) : null}

          {/* Top edge drag handle (--py) */}
          <div
            aria-label="Adjust vertical padding --py"
            aria-valuemax={MAX_PY}
            aria-valuemin={MIN_PY}
            aria-valuenow={py}
            className="group absolute -top-2 right-5 left-3 z-10 flex h-4 cursor-ns-resize touch-none items-center justify-center"
            onKeyDown={(event) => {
              if (event.key === "ArrowUp") {
                event.preventDefault()
                setPy((v) => clamp(v + 1, MIN_PY, MAX_PY))
              } else if (event.key === "ArrowDown") {
                event.preventDefault()
                setPy((v) => clamp(v - 1, MIN_PY, MAX_PY))
              }
            }}
            onPointerCancel={endEdgeDrag}
            onPointerDown={(event) => startEdgeDrag("py", event)}
            onPointerMove={(event) => moveEdgeDrag("py", event)}
            onPointerUp={endEdgeDrag}
            role="slider"
            tabIndex={0}
            title="Drag vertically to adjust --py"
          >
            <span
              className={cn(
                "h-0.5 w-7 rounded-full bg-foreground/25 transition-colors group-hover:bg-foreground/70",
                activeDrag === "py" && "bg-foreground",
              )}
            />
            {activeDrag === "py" ? (
              <span className="pointer-events-none absolute -top-7 rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[10px] text-background shadow-sm">
                --py: {py}px
              </span>
            ) : null}
          </div>

          {/* Right edge drag handle (--px) */}
          <div
            aria-label="Adjust horizontal padding --px"
            aria-valuemax={MAX_PX}
            aria-valuemin={MIN_PX}
            aria-valuenow={px}
            className="group absolute top-1/2 -right-2 z-10 flex h-6 w-4 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center"
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault()
                setPx((v) => clamp(v + 1, MIN_PX, MAX_PX))
              } else if (event.key === "ArrowLeft") {
                event.preventDefault()
                setPx((v) => clamp(v - 1, MIN_PX, MAX_PX))
              }
            }}
            onPointerCancel={endEdgeDrag}
            onPointerDown={(event) => startEdgeDrag("px", event)}
            onPointerMove={(event) => moveEdgeDrag("px", event)}
            onPointerUp={endEdgeDrag}
            role="slider"
            tabIndex={0}
            title="Drag horizontally to adjust --px"
          >
            <span
              className={cn(
                "h-5 w-0.5 rounded-full bg-foreground/25 transition-colors group-hover:bg-foreground/70",
                activeDrag === "px" && "bg-foreground",
              )}
            />
            {activeDrag === "px" ? (
              <span className="pointer-events-none absolute -right-18 rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-background shadow-sm">
                --px: {px}px
              </span>
            ) : null}
          </div>

          {/* Corner radius drag handle (--r) */}
          {measured ? (
            <div
              aria-label="Adjust corner radius --r"
              aria-valuemax={roundInt(pill)}
              aria-valuemin={0}
              aria-valuenow={roundInt(r)}
              className="group absolute top-0 z-20 flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center"
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault()
                  const next = clamp(roundInt(r) + 1, 0, roundInt(pill))
                  setRadiusOverride(next >= roundInt(pill) ? null : next)
                } else if (event.key === "ArrowRight") {
                  event.preventDefault()
                  setRadiusOverride(clamp(roundInt(r) - 1, 0, roundInt(pill)))
                }
              }}
              onPointerCancel={endEdgeDrag}
              onPointerDown={(event) => startEdgeDrag("r", event)}
              onPointerMove={(event) => moveEdgeDrag("r", event)}
              onPointerUp={endEdgeDrag}
              role="slider"
              style={{ left: cornerHandleX }}
              tabIndex={0}
              title="Drag horizontally to adjust --r"
            >
              <span
                className={cn(
                  "size-2.5 rounded-full border border-background bg-(--bc-amber-edge-hover) shadow-sm transition-transform group-hover:scale-125",
                  activeDrag === "r" && "scale-125",
                )}
              />
              {activeDrag === "r" ? (
                <span className="pointer-events-none absolute -top-7 rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-background shadow-sm">
                  --r: {radiusOverride === null ? "var(--pill)" : `${radiusOverride}px`}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Live wrong vs right comparison strip */}
      <div
        className={cn(
          chartTokens,
          "grid border-t border-border sm:grid-cols-2 sm:divide-x sm:divide-border",
        )}
      >
        <div className="flex flex-col items-center gap-3 px-5 py-4">
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-medium text-(--bc-terracotta-text)">
              ✕ Off-center · Naive
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              --edge: 0px
            </span>
          </div>
          <div className="flex min-h-14 items-center justify-center">
            <Badge
              className="text-base leading-[22px] font-medium text-foreground ring-1 ring-inset ring-foreground/15"
              style={badgeStyle}
            >
              {iconSide === "start" ? (
                <>
                  {showIcon ? (
                    <span data-slot="badge-icon" style={{ "--edge": "0px" } as React.CSSProperties}>
                      <CheckIcon aria-hidden="true" />
                    </span>
                  ) : null}
                  {showLabel ? (
                    <span data-slot="badge-label" style={{ "--edge": "0px" } as React.CSSProperties}>
                      Approve
                    </span>
                  ) : null}
                </>
              ) : (
                <>
                  {showLabel ? (
                    <span data-slot="badge-label" style={{ "--edge": "0px" } as React.CSSProperties}>
                      Approve
                    </span>
                  ) : null}
                  {showIcon ? (
                    <span data-slot="badge-icon" style={{ "--edge": "0px" } as React.CSSProperties}>
                      <CheckIcon aria-hidden="true" />
                    </span>
                  ) : null}
                </>
              )}
            </Badge>
          </div>
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {showIcon && py !== px ? `Icon ${px}px side vs ${py}px top` : null}
            {showIcon && py !== px && showLabel ? " · " : null}
            {showLabel
              ? `Optical ${roundInt(naiveOptical)}px, not ${px}px`
              : null}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-border px-5 py-4 sm:border-t-0">
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-medium text-(--bc-sage-text)">
              ✓ Concentric · π-compensated
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Badge default
            </span>
          </div>
          <div className="flex min-h-14 items-center justify-center">
            <Badge
              className="text-base leading-[22px] font-medium text-foreground ring-1 ring-inset ring-foreground/15"
              style={badgeStyle}
            >
              {iconSide === "start" ? (
                <>
                  {showIcon ? <CheckIcon aria-hidden="true" /> : null}
                  {showLabel ? "Approve" : null}
                </>
              ) : (
                <>
                  {showLabel ? "Approve" : null}
                  {showIcon ? <CheckIcon aria-hidden="true" /> : null}
                </>
              )}
            </Badge>
          </div>
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {showIcon ? `Icon ${py}px all around` : null}
            {showIcon && showLabel ? " · " : null}
            {showLabel
              ? `Optical ${px}px (${roundInt(compensatedLabelPhysical)}px physical)`
              : null}
          </p>
        </div>
      </div>

      {/* Mode toggle row */}
      <PlaygroundRow label="Canvas">
        <PlaygroundOptions
          label="Pill spacing formula"
          onValueChange={setMode}
          options={MODE_OPTIONS}
          value={mode}
        />
      </PlaygroundRow>

      {/* Composition & restore controls */}
      <PlaygroundRow className="flex-wrap justify-between" label="Children">
        <div className="flex flex-wrap items-center gap-1.5">
          {showIcon && showLabel ? (
            <Button
              onClick={() => {
                pushSnapshot()
                setIconSide((side) => (side === "start" ? "end" : "start"))
              }}
              size="sm"
              variant="ghost"
            >
              <ArrowsRightLeftIcon aria-hidden="true" className="size-3.5" />
              Swap order
            </Button>
          ) : null}
          {!showIcon ? (
            <Button
              onClick={() => restorePart("icon")}
              size="sm"
              variant="ghost"
            >
              Restore icon
            </Button>
          ) : null}
          {!showLabel ? (
            <Button
              onClick={() => restorePart("label")}
              size="sm"
              variant="ghost"
            >
              Restore label
            </Button>
          ) : null}
          {history.length > 0 ? (
            <Button onClick={undo} size="sm" variant="ghost">
              <ArrowUturnLeftIcon aria-hidden="true" className="size-3.5" />
              Undo
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            --py {py} · --px {px} · --r{" "}
            {radiusOverride === null ? `pill (${roundInt(pill)})` : radiusOverride}
          </span>
          <Button
            disabled={!isDirty}
            onClick={handleReset}
            size="sm"
            variant="ghost"
          >
            Reset
          </Button>
        </div>
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
