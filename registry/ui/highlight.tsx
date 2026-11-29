// @prometheus 0.2.0
"use client"

import * as React from "react"
import type { ComponentProps, CSSProperties } from "react"

import {
  chartColorVars,
  chartTokens,
  isChartColor,
  type ChartColor,
} from "@/lib/chart-palette"
import { cn } from "@/lib/utils"

export const highlightVariants = [
  "marker",
  "brush",
  "underline",
  "circle",
] as const

export type HighlightVariant = (typeof highlightVariants)[number]
export type HighlightColor = ChartColor | "primary" | (string & {})

export type HighlightProps = ComponentProps<"span"> & {
  /** Expressive SVG mark drawn behind the text. Defaults to `"marker"`. */
  variant?: HighlightVariant
  /**
   * A Data Foundations palette name (`blue`, `sand`, `terracotta`, `plum`,
   * `sage`, `amber`), `"primary"`, or any CSS color. Defaults to `"sand"`.
   */
  color?: HighlightColor
  /**
   * Animate the mark drawing in when it enters the viewport.
   * Respects `prefers-reduced-motion: reduce` by showing the end state immediately.
   */
  animate?: boolean
  /** Delay in milliseconds before the draw-in begins when `animate` is set. */
  delay?: number
}

// Per-hue light-mode wash opacity so body text (#73574a) clears WCAG AA on
// both warm paper (#f7f6f2) and white cards (#ffffff). Dark-mode palette tokens
// already carry ~30% translucency, so dark mode uses 100% of `--bar`.
const LIGHT_FILL_MIX: Record<ChartColor, string> = {
  sand: "76%",
  sage: "62%",
  amber: "56%",
  blue: "48%",
  terracotta: "42%",
  plum: "38%",
}

const DEFAULT_STAGGER_MS = 110

type LineFragment = {
  left: number
  top: number
  width: number
  height: number
}

function resolveColorVars(color: HighlightColor): CSSProperties {
  if (color === "primary") {
    return {
      "--highlight-fill":
        "color-mix(in oklab, var(--primary) 16%, transparent)",
      "--highlight-stroke":
        "color-mix(in oklab, var(--primary) 58%, transparent)",
    } as CSSProperties
  }

  if (isChartColor(color)) {
    return {
      ...chartColorVars(color),
      "--highlight-fill-mix": LIGHT_FILL_MIX[color],
      "--highlight-fill":
        "color-mix(in oklab, var(--bar) var(--highlight-fill-mix, 56%), transparent)",
      "--highlight-stroke": "var(--bar-edge)",
    } as CSSProperties
  }

  return {
    "--highlight-fill": `color-mix(in oklab, ${color} 34%, transparent)`,
    "--highlight-stroke": color,
  } as CSSProperties
}

/**
 * Coalesces inline client rects on the same visual line into one box per line
 * fragment so nested formatting or kerning splits don't create duplicate SVGs.
 */
function measureLineFragments(
  root: HTMLElement,
  anchor: HTMLElement,
): LineFragment[] {
  const raw = Array.from(root.getClientRects()).filter(
    (rect) => rect.width > 0.5 && rect.height > 0.5,
  )
  if (raw.length <= 1) return []

  const anchorRect = anchor.getBoundingClientRect()
  const sorted = [...raw].sort((a, b) => a.top - b.top || a.left - b.left)

  const merged: { left: number; top: number; right: number; bottom: number }[] =
    []
  for (const rect of sorted) {
    const prev = merged[merged.length - 1]
    const minHeight = prev ? Math.min(prev.bottom - prev.top, rect.height) : 0
    if (prev && Math.abs(rect.top - prev.top) < minHeight * 0.5) {
      prev.left = Math.min(prev.left, rect.left)
      prev.top = Math.min(prev.top, rect.top)
      prev.right = Math.max(prev.right, rect.right)
      prev.bottom = Math.max(prev.bottom, rect.bottom)
    } else {
      merged.push({
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      })
    }
  }

  if (merged.length <= 1) return []

  return merged.map((box) => ({
    left: box.left - anchorRect.left,
    top: box.top - anchorRect.top,
    width: box.right - box.left,
    height: box.bottom - box.top,
  }))
}

function useDrawn(ref: React.RefObject<Element | null>, animate: boolean) {
  const [drawn, setDrawn] = React.useState(!animate)

  React.useEffect(() => {
    if (!animate) {
      setDrawn(true)
      return
    }

    const element = ref.current
    if (!element) return

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setDrawn(true)
      return
    }

    let raf = 0
    setDrawn(false)

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        // Wait one animation frame so the initial hidden state paints before transitioning.
        raf = requestAnimationFrame(() => setDrawn(true))
      },
      { threshold: 0.1 },
    )

    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [ref, animate])

  return drawn
}

type HighlightSvgProps = {
  variant: HighlightVariant
  animate: boolean
  delayMs: number
  lineIndex: number
  singleLine: boolean
  fragment?: LineFragment
}

function fragmentBoxStyle(
  variant: HighlightVariant,
  fragment: LineFragment,
): CSSProperties {
  switch (variant) {
    case "marker":
      return {
        left: `calc(${fragment.left}px - 0.04em)`,
        top: `calc(${fragment.top}px + 0.04em)`,
        width: `calc(${fragment.width}px + 0.08em)`,
        height: `${fragment.height}px`,
      }
    case "brush":
      return {
        left: `calc(${fragment.left}px - 0.06em)`,
        top: `calc(${fragment.top}px - 0.02em)`,
        width: `calc(${fragment.width}px + 0.12em)`,
        height: `calc(${fragment.height}px + 0.06em)`,
      }
    case "underline":
      return {
        left: `calc(${fragment.left}px - 0.04em)`,
        top: `calc(${fragment.top + fragment.height}px - 0.16em)`,
        width: `calc(${fragment.width}px + 0.08em)`,
        height: "0.34em",
      }
    case "circle":
      return {
        left: `calc(${fragment.left}px - 0.16em)`,
        top: `calc(${fragment.top}px - 0.18em)`,
        width: `calc(${fragment.width}px + 0.32em)`,
        height: `calc(${fragment.height}px + 0.36em)`,
      }
  }
}

const SINGLE_LINE_POSITION: Record<HighlightVariant, string> = {
  marker: "-inset-x-[0.04em] top-[0.04em] h-full w-[calc(100%+0.08em)]",
  brush: "-inset-x-[0.06em] -top-[0.02em] h-[calc(100%+0.06em)] w-[calc(100%+0.12em)]",
  underline: "-inset-x-[0.04em] -bottom-[0.14em] h-[0.34em] w-[calc(100%+0.08em)]",
  circle: "-inset-x-[0.16em] -inset-y-[0.18em] h-[calc(100%+0.36em)] w-[calc(100%+0.32em)]",
}

function transitionDelayFor(delayMs: number, lineIndex: number, extraMs = 0) {
  const baseMs = delayMs + extraMs
  if (lineIndex === 0) {
    return baseMs > 0 ? `${baseMs}ms` : undefined
  }
  return `calc(${baseMs}ms + ${lineIndex} * var(--highlight-stagger, ${DEFAULT_STAGGER_MS}ms))`
}

function HighlightSvg({
  variant,
  animate,
  delayMs,
  lineIndex,
  singleLine,
  fragment,
}: HighlightSvgProps) {
  const positionClass = singleLine
    ? cn("pointer-events-none absolute -z-10 select-none overflow-visible", SINGLE_LINE_POSITION[variant])
    : "pointer-events-none absolute select-none overflow-visible"

  const boxStyle = !singleLine && fragment ? fragmentBoxStyle(variant, fragment) : undefined
  const delayValue = animate ? transitionDelayFor(delayMs, lineIndex) : undefined
  const delayStyle = delayValue ? { transitionDelay: delayValue } : undefined

  if (variant === "marker") {
    return (
      <svg
        aria-hidden="true"
        className={cn(
          positionClass,
          "text-(--highlight-fill)",
          animate &&
            "motion-safe:[transition:clip-path_var(--highlight-duration,var(--duration-considered,480ms))_var(--ease-enter,cubic-bezier(0.16,1,0.3,1))] [clip-path:inset(0_0_0_0)] motion-safe:group-data-[drawn=false]/highlight:[clip-path:inset(0_100%_0_0)]",
        )}
        fill="none"
        focusable="false"
        preserveAspectRatio="none"
        style={{ ...boxStyle, ...delayStyle }}
        viewBox="0 0 200 44"
      >
        <path
          d="M4 11 C42 7.5 118 6.5 194 9.5 C198 15 198.5 29 195 36.5 C142 39 64 40 3 37.5 C0.5 29.5 1 18 4 11 Z"
          fill="currentColor"
        />
        <path
          d="M8 22 C58 19.5 132 19 193 21.5 C195 27.5 194.5 34 191.5 36.5 C138 38.5 68 39 6 36.5 C4.5 31 5 25.5 8 22 Z"
          fill="currentColor"
          opacity="0.28"
        />
      </svg>
    )
  }

  if (variant === "brush") {
    return (
      <svg
        aria-hidden="true"
        className={cn(
          positionClass,
          "text-(--highlight-fill)",
          animate &&
            "motion-safe:[transition:clip-path_var(--highlight-duration,var(--duration-considered,480ms))_var(--ease-enter,cubic-bezier(0.16,1,0.3,1))] [clip-path:inset(0_0_0_0)] motion-safe:group-data-[drawn=false]/highlight:[clip-path:inset(0_100%_0_0)]",
        )}
        fill="none"
        focusable="false"
        preserveAspectRatio="none"
        style={{ ...boxStyle, ...delayStyle }}
        viewBox="0 0 220 48"
      >
        <path
          d="M8 15 C34 10 88 8 152 8.5 C182 9 203 10.5 215 12 C217.5 15 213 18.5 217 22 C219 25 215 29 212 34 C208 38 197 38.5 180 39 C128 41 62 42 10 39.5 C4 38.5 2 35.5 5.5 32.5 C1.5 29 3 24 6.5 21 C3.5 18.5 5 16 8 15 Z"
          fill="currentColor"
        />
        <path
          d="M14 34 C68 37 144 36.5 206 33.5 C208 35.5 204 39 198 39.5 C138 42 64 42.5 12 39.5 C9.5 38 11 35.5 14 34 Z"
          fill="currentColor"
          opacity="0.34"
        />
      </svg>
    )
  }

  if (variant === "underline") {
    const echoDelay = animate ? transitionDelayFor(delayMs, lineIndex, 70) : undefined
    return (
      <svg
        aria-hidden="true"
        className={cn(positionClass, "text-(--highlight-stroke)")}
        fill="none"
        focusable="false"
        preserveAspectRatio="none"
        style={boxStyle}
        viewBox="0 0 200 18"
      >
        <path
          className={cn(
            "[stroke-width:clamp(1.75px,0.12em,3.25px)]",
            animate &&
              "motion-safe:[transition:stroke-dashoffset_var(--highlight-duration,var(--duration-considered,480ms))_var(--ease-enter,cubic-bezier(0.16,1,0.3,1)),opacity_1ms_linear] [stroke-dasharray:1.05] [stroke-dashoffset:0] motion-safe:group-data-[drawn=false]/highlight:opacity-0 motion-safe:group-data-[drawn=false]/highlight:[stroke-dashoffset:1.05]",
          )}
          d="M3 12.5 C54 6.5 134 5.5 197 10.5"
          pathLength={1}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={delayStyle}
          vectorEffect="non-scaling-stroke"
        />
        <path
          className={cn(
            "[stroke-width:clamp(1px,0.06em,2px)]",
            animate &&
              "motion-safe:[transition:stroke-dashoffset_var(--highlight-duration,var(--duration-considered,480ms))_var(--ease-enter,cubic-bezier(0.16,1,0.3,1)),opacity_1ms_linear] [stroke-dasharray:1.05] [stroke-dashoffset:0] motion-safe:group-data-[drawn=false]/highlight:opacity-0 motion-safe:group-data-[drawn=false]/highlight:[stroke-dashoffset:1.05]",
          )}
          d="M22 15.5 C78 11.5 144 10.5 188 13.5"
          opacity="0.45"
          pathLength={1}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={echoDelay ? { transitionDelay: echoDelay } : undefined}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      className={cn(positionClass, "text-(--highlight-stroke)")}
      fill="none"
      focusable="false"
      preserveAspectRatio="none"
      style={boxStyle}
      viewBox="0 0 200 64"
    >
      <path
        className={cn(
          "[stroke-width:clamp(1.6px,0.1em,2.75px)]",
          animate &&
            "motion-safe:[transition:stroke-dashoffset_calc(var(--highlight-duration,var(--duration-considered,480ms))*1.2)_var(--ease-enter,cubic-bezier(0.16,1,0.3,1)),opacity_1ms_linear] [stroke-dasharray:1.05] [stroke-dashoffset:0] motion-safe:group-data-[drawn=false]/highlight:opacity-0 motion-safe:group-data-[drawn=false]/highlight:[stroke-dashoffset:1.05]",
        )}
        d="M28 11 C78 3 158 4 188 18 C201 25 200 43 182 52 C152 62 56 62 18 51 C2 45 1 25 16 15 C32 6 68 5 94 7"
        pathLength={1}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={delayStyle}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function Highlight({
  variant = "marker",
  color = "sand",
  animate = false,
  delay = 0,
  className,
  style,
  children,
  ...props
}: HighlightProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null)
  const anchorRef = React.useRef<HTMLSpanElement>(null)
  const [fragments, setFragments] = React.useState<LineFragment[]>([])
  const drawn = useDrawn(rootRef, animate)

  const measure = React.useCallback(() => {
    const root = rootRef.current
    const anchor = anchorRef.current
    if (!root || !anchor) return
    const next = measureLineFragments(root, anchor)
    setFragments((prev) => {
      if (
        prev.length === next.length &&
        prev.every(
          (item, i) =>
            Math.abs(item.left - next[i].left) < 0.5 &&
            Math.abs(item.top - next[i].top) < 0.5 &&
            Math.abs(item.width - next[i].width) < 0.5 &&
            Math.abs(item.height - next[i].height) < 0.5,
        )
      ) {
        return prev
      }
      return next
    })
  }, [])

  React.useLayoutEffect(() => {
    measure()
    const target = rootRef.current?.parentElement ?? rootRef.current
    if (!target || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(target)
    const fonts = document.fonts
    let active = true
    fonts?.ready.then(() => {
      if (active) measure()
    })
    return () => {
      active = false
      observer.disconnect()
    }
  }, [measure, children, variant])

  const isMultiLine = fragments.length > 1
  const paletteVars = React.useMemo(() => resolveColorVars(color), [color])
  const isPalette = isChartColor(color)

  return (
    <span
      className={cn(
        chartTokens,
        "group/highlight relative isolate inline [box-decoration-break:clone] [-webkit-box-decoration-break:clone]",
        isPalette && "dark:[--highlight-fill-mix:100%]",
        variant === "marker" && "px-[0.18em]",
        variant === "brush" && "px-[0.22em]",
        variant === "underline" && "px-[0.04em]",
        variant === "circle" && "px-[0.22em]",
        className,
      )}
      data-drawn={drawn ? "true" : "false"}
      data-multiline={isMultiLine ? "true" : undefined}
      data-slot="highlight"
      data-variant={variant}
      ref={rootRef}
      style={{ ...paletteVars, ...style }}
      {...props}
    >
      {/* Out-of-flow 0x0 anchor pins multi-line fragment SVGs to exact line boxes without creating line-break opportunities. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 -z-10 size-0 overflow-visible"
        ref={anchorRef}
      >
        {isMultiLine
          ? fragments.map((fragment, index) => (
              <HighlightSvg
                animate={animate}
                delayMs={delay}
                fragment={fragment}
                key={index}
                lineIndex={index}
                singleLine={false}
                variant={variant}
              />
            ))
          : null}
      </span>
      {!isMultiLine ? (
        <HighlightSvg
          animate={animate}
          delayMs={delay}
          lineIndex={0}
          singleLine
          variant={variant}
        />
      ) : null}
      {children}
    </span>
  )
}

export { Highlight }
export type { ChartColor }
