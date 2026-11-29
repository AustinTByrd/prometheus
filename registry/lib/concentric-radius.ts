// @prometheus 0.2.0

import type { CSSProperties } from "react"

/**
 * Prometheus radius tokens (`--radius: 0.75rem` → `lg` = 12px).
 * Keep in sync with `@theme inline` in `app/globals.css`.
 */
export const RADIUS_TOKENS = {
  xs: { cssVar: "var(--radius-xs)", px: 6, className: "concentric-radius-xs" },
  sm: { cssVar: "var(--radius-sm)", px: 8, className: "concentric-radius-sm" },
  md: { cssVar: "var(--radius-md)", px: 10, className: "concentric-radius-md" },
  lg: { cssVar: "var(--radius-lg)", px: 12, className: "concentric-radius-lg" },
  xl: { cssVar: "var(--radius-xl)", px: 14, className: "concentric-radius-xl" },
  "2xl": {
    cssVar: "var(--radius-2xl)",
    px: 18,
    className: "concentric-radius-2xl",
  },
  "3xl": {
    cssVar: "var(--radius-3xl)",
    px: 22,
    className: "concentric-radius-3xl",
  },
} as const

export type RadiusToken = keyof typeof RADIUS_TOKENS

export type ConcentricLength = number | RadiusToken | (string & {})

/** Utility class that applies `max(0px, outer - padding - border)` to a nested element. */
export const concentricInner = "rounded-concentric" as const

function resolveRadiusValue(value: ConcentricLength): string {
  if (typeof value === "number") return `${value}px`
  if (value in RADIUS_TOKENS) {
    return RADIUS_TOKENS[value as RadiusToken].cssVar
  }
  return value
}

function resolveLengthValue(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value
}

/**
 * Concentric inner corner radius in pixels: `max(0, outer - padding - border)`.
 */
export function concentricRadius(
  outer: number,
  padding: number,
  border = 0
): number {
  return Math.max(0, outer - padding - border)
}

/**
 * CSS `max(0px, calc(...))` expression for a concentric inner corner radius.
 */
export function concentricCssRadius(
  outer: ConcentricLength,
  padding: number | string,
  border: number | string = 0
): string {
  const outerValue = resolveRadiusValue(outer)
  const paddingValue = resolveLengthValue(padding)
  const borderValue = resolveLengthValue(border)

  if (border === 0 || borderValue === "0px") {
    return `max(0px, calc(${outerValue} - ${paddingValue}))`
  }

  return `max(0px, calc(${outerValue} - ${paddingValue} - ${borderValue}))`
}

export type ConcentricStyleOptions = {
  /** Outer radius as px, a Prometheus token (`"lg"`, `"2xl"`), or any CSS length. */
  radius?: ConcentricLength
  /** Inset or padding subtracted from the outer radius (px or CSS length). */
  padding?: number | string
  /** Optional outer border width subtracted from the outer radius (px or CSS length). */
  border?: number | string
  /** Also apply `borderRadius` from `--concentric-radius`. Defaults to `true` when `radius` is passed. */
  applyRadius?: boolean
  /** Also apply `padding` from `--concentric-padding`. Defaults to `false`. */
  applyPadding?: boolean
}

/**
 * Inline CSS custom properties for an outer concentric container.
 * Descendants using `rounded-concentric` (or directional `rounded-t-concentric`, etc.)
 * compute `max(0px, outer - padding - border)`.
 */
export function concentricStyle({
  radius,
  padding,
  border,
  applyRadius = radius !== undefined,
  applyPadding = false,
}: ConcentricStyleOptions): CSSProperties {
  const style: Record<string, string> = {}

  if (radius !== undefined) {
    style["--concentric-radius"] = resolveRadiusValue(radius)
    if (applyRadius) {
      style.borderRadius = "var(--concentric-radius)"
    }
  }

  if (padding !== undefined) {
    style["--concentric-padding"] = resolveLengthValue(padding)
    if (applyPadding) {
      style.padding = "var(--concentric-padding)"
    }
  }

  if (border !== undefined) {
    style["--concentric-border"] = resolveLengthValue(border)
  }

  return style as CSSProperties
}
