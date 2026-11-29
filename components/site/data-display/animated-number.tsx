"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

export type AnimatedNumberProps = {
  value: number
  format?: Intl.NumberFormatOptions
  locale?: string
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  tabular?: boolean
  animate?: boolean
  className?: string
}

function DigitRoller({
  digit,
  animate,
}: {
  digit: number
  animate: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none"
    >
      <span
        className={cn(
          "flex flex-col will-change-transform",
          animate &&
            "transition-transform duration-(--duration-considered) ease-(--ease-enter)",
        )}
        style={{ transform: `translateY(${-digit * 10}%)` }}
      >
        {DIGITS.map((item) => (
          <span
            className="flex h-[1em] items-center justify-center leading-none"
            key={item}
          >
            {item}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * Formatted numeric readout with per-column digit rolling and a single
 * screen-reader announcement. Inherits font size, weight, color, and tracking.
 */
export function AnimatedNumber({
  value,
  format,
  locale = "en-US",
  prefix,
  suffix,
  tabular = true,
  animate = true,
  className,
}: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion() ?? false
  const shouldAnimate = animate && !reduceMotion

  const formatted = React.useMemo(
    () => new Intl.NumberFormat(locale, format).format(value),
    [format, locale, value],
  )

  const chars = Array.from(formatted)

  return (
    <span
      className={cn(
        "inline-flex items-baseline leading-none",
        tabular ? "tabular-nums" : "proportional-nums",
        className,
      )}
    >
      <span className="sr-only">
        {typeof prefix === "string" ? prefix : ""}
        {formatted}
        {typeof suffix === "string" ? suffix : ""}
      </span>
      {prefix ? (
        <span aria-hidden="true" className="shrink-0">
          {prefix}
        </span>
      ) : null}
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((char, index) => {
          const isDigit = char >= "0" && char <= "9"
          const keyFromRight = chars.length - index
          if (!isDigit) {
            return (
              <span className="inline-block" key={`sep-${keyFromRight}-${char}`}>
                {char}
              </span>
            )
          }
          return (
            <DigitRoller
              animate={shouldAnimate}
              digit={Number(char)}
              key={`col-${keyFromRight}`}
            />
          )
        })}
      </span>
      {suffix ? (
        <span aria-hidden="true" className="shrink-0">
          {suffix}
        </span>
      ) : null}
    </span>
  )
}
