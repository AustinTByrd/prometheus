// @prometheus 0.2.0
"use client"

import * as React from "react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

import {
  chartColorVars,
  chartTagWash,
  chartTokens,
  type ChartColor,
} from "@/lib/chart-palette"
import { SURFACE_BG } from "@/lib/surface-classes"
import { useSurface } from "@/lib/surface-context"

const neutralVars = {
  "--bar-tag": "color-mix(in oklab, var(--foreground) 8%, transparent)",
  "--bar-text": "var(--muted-foreground)",
} as const

const sizeClasses = {
  default: "[--py:0.25em] [--px:0.5em] text-xs leading-none",
  lg: "[--py:0.3em] [--px:0.6em] text-sm leading-none",
} as const

function trimTextRun(run: (string | number)[]): (string | number)[] {
  const result = [...run]

  while (result.length > 0 && typeof result[0] === "string") {
    const trimmed = result[0].trimStart()
    if (trimmed === "") {
      result.shift()
    } else {
      result[0] = trimmed
      break
    }
  }

  while (result.length > 0 && typeof result[result.length - 1] === "string") {
    const last = result[result.length - 1] as string
    const trimmed = last.trimEnd()
    if (trimmed === "") {
      result.pop()
    } else {
      result[result.length - 1] = trimmed
      break
    }
  }

  return result
}

function flattenNodes(nodes: ReactNode, out: ReactNode[] = []): ReactNode[] {
  React.Children.forEach(nodes, (child) => {
    if (child == null || typeof child === "boolean") return
    if (React.isValidElement<{ children?: ReactNode }>(child) && child.type === React.Fragment) {
      flattenNodes(child.props.children, out)
      return
    }
    out.push(child)
  })
  return out
}

// Wrap bare text/number runs in a span so CSS :first-child / :last-child can apply --edge.
function normalizeBadgeChildren(children: ReactNode): ReactNode[] {
  const flat = flattenNodes(children)
  const result: ReactNode[] = []
  let textRun: (string | number)[] = []
  let labelIndex = 0

  const flushTextRun = () => {
    if (textRun.length === 0) return
    const trimmed = trimTextRun(textRun)
    textRun = []
    if (trimmed.length === 0) return
    result.push(
      <span data-slot="badge-label" key={`__badge-label-${labelIndex++}`}>
        {trimmed}
      </span>,
    )
  }

  for (const node of flat) {
    if (typeof node === "string" || typeof node === "number") {
      textRun.push(node)
    } else {
      flushTextRun()
      result.push(node)
    }
  }
  flushTextRun()

  return result
}

export type BadgeProps = ComponentProps<"span"> & {
  /**
   * A Data Foundations palette name, or any CSS color.
   * Omit for the neutral muted look.
   */
  color?: ChartColor | (string & {})
  /** `lg` is one step up for denser labels and titles. */
  size?: keyof typeof sizeClasses
}

function Badge({
  children,
  className,
  color,
  size = "default",
  style,
  ...props
}: BadgeProps) {
  const level = useSurface()
  const vars = color == null ? neutralVars : chartColorVars(color)

  return (
    <span
      className={cn(
        chartTokens,
        SURFACE_BG[level],
        chartTagWash,
        "inline-flex w-fit shrink-0 items-center justify-center font-normal whitespace-nowrap text-(--bar-text)",
        "[--pill:calc(var(--py)_+_0.5lh)] [--r:var(--pill)]",
        "rounded-(--r) px-(--px) py-(--py) gap-[max(var(--py),var(--px)_-_(1lh_-_1cap)_/_2)]",
        "[&>*]:relative [&>*]:[--edge:calc(var(--r)_*_(1_-_pi_/_4)_*_var(--r)_/_var(--pill))]",
        "[&>svg]:size-[1lh] [&>svg]:[--edge:calc(var(--py)_-_var(--px))]",
        "[&>[data-slot=badge-icon]]:inline-flex [&>[data-slot=badge-icon]]:size-[1lh] [&>[data-slot=badge-icon]]:shrink-0 [&>[data-slot=badge-icon]]:items-center [&>[data-slot=badge-icon]]:justify-center [&>[data-slot=badge-icon]]:[--edge:calc(var(--py)_-_var(--px))]",
        "[&_svg]:pointer-events-none [&_svg]:relative [&_svg]:size-[1lh] [&_svg]:shrink-0",
        "[&>:first-child]:ms-(--edge) [&>:last-child]:me-(--edge)",
        sizeClasses[size],
        className,
      )}
      data-slot="badge"
      style={{ ...vars, ...style }}
      {...props}
    >
      {normalizeBadgeChildren(children)}
    </span>
  )
}

export { Badge }
export type { ChartColor }
