"use client"

import * as React from "react"
import type { CSSProperties } from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { breakpoints } from "@/lib/breakpoints"
import {
  concentricRadius,
  concentricStyle,
  RADIUS_TOKENS,
  type RadiusToken,
} from "@/lib/concentric-radius"
import { dropCapClass, typeRamp, type TypeStep } from "@/lib/typography"
import { cn } from "@/lib/utils"

function PreviewWell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-background text-foreground shadow-surface-3",
        className
      )}
    >
      {children}
    </div>
  )
}

const BACKGROUNDS = [
  { label: "bg-background", className: "bg-background" },
  { label: "bg-card", className: "bg-card" },
  { label: "bg-popover", className: "bg-popover" },
  { label: "bg-secondary", className: "bg-secondary" },
  { label: "bg-muted", className: "bg-muted" },
  { label: "bg-accent", className: "bg-accent" },
  { label: "bg-primary", className: "bg-primary" },
  { label: "bg-destructive", className: "bg-destructive" },
  { label: "bg-surface-1", className: "bg-surface-1" },
  { label: "bg-surface-3", className: "bg-surface-3" },
  { label: "bg-surface-5", className: "bg-surface-5" },
] as const

const FOREGROUNDS = [
  {
    label: "text-foreground",
    className: "text-foreground",
    sample: "Important copy",
  },
  {
    label: "text-muted-foreground",
    className: "text-muted-foreground",
    sample: "Supporting text",
  },
  {
    label: "text-primary",
    className: "text-primary",
    sample: "Umber emphasis",
  },
  {
    label: "text-destructive",
    className: "text-destructive",
    sample: "Error and danger",
  },
] as const

const BOUNDARIES = [
  {
    label: "--primary",
    className: "bg-primary shadow-surface-2",
  },
  {
    label: "--ring",
    className: "bg-surface-3 ring-3 ring-ring",
  },
  {
    label: "--border",
    className: "border border-border bg-surface-3",
  },
  {
    label: "--input",
    className: "border border-input bg-surface-3",
  },
] as const

export function FoundationsBackgrounds() {
  return (
    <PreviewWell className="p-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {BACKGROUNDS.map((token) => (
          <div className="flex min-w-0 flex-col gap-2" key={token.label}>
            <div
              className={cn(
                "h-12 rounded-xl shadow-surface-2",
                token.className
              )}
            />
            <span className="truncate font-mono text-xs text-muted-foreground">
              {token.label}
            </span>
          </div>
        ))}
      </div>
    </PreviewWell>
  )
}

export function FoundationsForegrounds() {
  return (
    <PreviewWell className="flex flex-col gap-3 p-6">
      {FOREGROUNDS.map((token) => (
        <div className="flex items-baseline gap-3" key={token.label}>
          <span className={cn("text-sm font-medium", token.className)}>
            Aa · {token.sample}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {token.label}
          </span>
        </div>
      ))}
    </PreviewWell>
  )
}

export function FoundationsAccentBoundaries() {
  return (
    <PreviewWell className="p-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {BOUNDARIES.map((token) => (
          <div className="flex min-w-0 flex-col gap-2" key={token.label}>
            <div className={cn("h-12 rounded-xl", token.className)} />
            <span className="truncate font-mono text-xs text-muted-foreground">
              {token.label}
            </span>
          </div>
        ))}
      </div>
    </PreviewWell>
  )
}

const SPACE_STEPS = [4, 8, 12, 16, 24, 32] as const

const RADIUS_STEPS = [
  { label: "xs", className: "rounded-xs", size: "6px" },
  { label: "sm", className: "rounded-sm", size: "8px" },
  { label: "md", className: "rounded-md", size: "10px" },
  { label: "lg", className: "rounded-lg", size: "12px" },
  { label: "xl", className: "rounded-xl", size: "14px" },
  { label: "2xl", className: "rounded-2xl", size: "18px" },
] as const

const CONTROL_SIZES = [
  { label: "sm", className: "h-7 text-[0.8rem]", size: "28px" },
  { label: "default", className: "h-8 text-sm", size: "32px" },
  { label: "lg", className: "h-9 text-sm", size: "36px" },
] as const

function remPx(rem: string) {
  return Math.round(parseFloat(rem) * 16)
}

export function FoundationsTypeRamp() {
  return (
    <PreviewWell className="flex flex-col gap-4 p-6">
      {(Object.entries(typeRamp) as [TypeStep, (typeof typeRamp)[TypeStep]][]).map(
        ([name, step]) => (
          <div
            className="grid grid-cols-[4rem_1fr] items-baseline gap-x-4 gap-y-0.5 sm:grid-cols-[4rem_1fr_auto]"
            key={name}
          >
            <span className="font-mono text-xs text-muted-foreground">{name}</span>
            <p
              className={cn(
                "min-w-0 truncate",
                step.display ? "font-display" : "font-normal",
                step.className
              )}
            >
              The quick brown fox
            </p>
            <span className="col-start-2 text-sm text-muted-foreground">
              {step.role}
            </span>
            <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:block sm:self-center">
              {remPx(step.size)} / {remPx(step.lineHeight)}
            </span>
          </div>
        )
      )}
    </PreviewWell>
  )
}

export function FoundationsProse() {
  return (
    <PreviewWell className="p-6">
      <div className="prose">
        <h2>A section title</h2>
        <p>
          Body copy sits on the base step, inside a 65 character measure.
          Titles use Geist Serif.
        </p>
        <p>
          A second paragraph follows, with a <a href="#prose">link</a> and{" "}
          <strong>medium emphasis</strong>.
        </p>
        <ul>
          <li>Lists use the same measure.</li>
          <li>Items stay one idea each.</li>
        </ul>
      </div>
    </PreviewWell>
  )
}

export function FoundationsDropCap() {
  const [lines, setLines] = React.useState(2)

  return (
    <PlaygroundFigure>
      <PlaygroundStage className="items-stretch justify-start">
        <div
          className={cn("prose w-full", dropCapClass())}
          style={{ "--drop-cap-lines": lines } as CSSProperties}
        >
          <p>
            Once the page settles, the opening letter sinks in Geist Serif so
            the paragraph reads like a chapter start. Drag the slider below to
            change how many body lines tall the cap is — default is two, and
            you can take it as high as five. The measure stays on the prose
            step, so the sunk letter keeps its proportions against the text
            beside it while the rest of the copy wraps underneath. Later lines
            keep flowing at the base size with no extra emphasis, which is how
            a long opening stays readable when the cap is tall. Use this when a
            section needs a clear beginning without turning the whole block
            into a display title.
          </p>
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <Slider
          className="w-full min-w-0"
          label="2"
          max={5}
          min={2}
          size="default"
          step={1}
          value={lines}
          onChange={(value) => {
            if (typeof value === "number") setLines(value)
          }}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function FoundationsBreakpoints() {
  const widest = breakpoints.xl.px

  return (
    <PreviewWell className="flex flex-col gap-4 p-6">
      {(
        Object.entries(breakpoints) as [
          keyof typeof breakpoints,
          (typeof breakpoints)[keyof typeof breakpoints],
        ][]
      ).map(([name, step]) => (
        <div className="grid grid-cols-[2.5rem_1fr] items-center gap-x-3 gap-y-1" key={name}>
          <span className="font-mono text-xs text-muted-foreground">{name}</span>
          <span className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <span
              className="block h-2 rounded-full bg-foreground/40"
              style={{ width: `${(step.px / widest) * 100}%` }}
            />
          </span>
          <span className="col-start-2 text-sm text-muted-foreground">
            {step.rem} · {step.px}px. {step.role}
          </span>
        </div>
      ))}
    </PreviewWell>
  )
}

export function FoundationsSpacing() {
  return (
    <PreviewWell className="flex flex-wrap items-end gap-4 p-6">
      {SPACE_STEPS.map((px) => (
        <div className="flex flex-col items-center gap-2" key={px}>
          <div
            className="bg-foreground/20"
            style={{ width: px, height: px }}
          />
          <span className="font-mono text-xs text-muted-foreground">{px}</span>
        </div>
      ))}
    </PreviewWell>
  )
}

export function FoundationsControlSizes() {
  return (
    <PreviewWell className="flex flex-col gap-3 p-6">
      {CONTROL_SIZES.map((size) => (
        <div className="flex items-center gap-3" key={size.label}>
          <span
            className={cn(
              "inline-flex items-center rounded-sm bg-secondary px-2.5 font-medium text-secondary-foreground",
              size.className
            )}
          >
            {size.label}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {size.size}
          </span>
        </div>
      ))}
    </PreviewWell>
  )
}

export function FoundationsRadius() {
  return (
    <PreviewWell className="flex flex-wrap items-end gap-4 p-6">
      {RADIUS_STEPS.map((step) => (
        <div className="flex flex-col items-center gap-2" key={step.label}>
          <div
            className={cn(
              "size-14 bg-secondary shadow-surface-2",
              step.className
            )}
          />
          <span className="font-mono text-xs text-muted-foreground">
            {step.label} · {step.size}
          </span>
        </div>
      ))}
    </PreviewWell>
  )
}

const CONCENTRIC_CONTEXTS = [
  { value: "card", label: "Card" },
  { value: "input", label: "Input" },
  { value: "media", label: "Media" },
  { value: "popover", label: "Popover" },
] as const

type ConcentricContext = (typeof CONCENTRIC_CONTEXTS)[number]["value"]

const CONCENTRIC_TOKEN_PRESETS: readonly {
  value: RadiusToken
  label: string
  px: number
}[] = [
  { value: "lg", label: "lg · 12", px: RADIUS_TOKENS.lg.px },
  { value: "xl", label: "xl · 14", px: RADIUS_TOKENS.xl.px },
  { value: "2xl", label: "2xl · 18", px: RADIUS_TOKENS["2xl"].px },
  { value: "3xl", label: "3xl · 22", px: RADIUS_TOKENS["3xl"].px },
]

function radiusUtilityFor(px: number): string {
  const match = (
    Object.entries(RADIUS_TOKENS) as [
      RadiusToken,
      (typeof RADIUS_TOKENS)[RadiusToken],
    ][]
  ).find(([, token]) => token.px === px)
  return match ? match[1].className : `concentric-radius-[${px}px]`
}

function paddingUtilityFor(px: number): string {
  if (px % 2 === 0) return `concentric-p-${px / 4}`
  return `concentric-p-[${px}px]`
}

function ConcentricSpecimen({
  mode,
  context,
  outer,
  padding,
}: {
  mode: "naive" | "concentric"
  context: ConcentricContext
  outer: number
  padding: number
}) {
  const isConcentric = mode === "concentric"
  const inner = isConcentric ? concentricRadius(outer, padding) : outer
  const outerStyle: CSSProperties = isConcentric
    ? concentricStyle({ radius: outer, padding, applyPadding: true })
    : ({
        "--demo-naive-radius": `${outer}px`,
        borderRadius: `${outer}px`,
        padding: `${padding}px`,
      } as CSSProperties)
  const innerStyle: CSSProperties | undefined = isConcentric
    ? undefined
    : { borderRadius: `${outer}px` }
  const controlRadiusClass = isConcentric
    ? "rounded-concentric"
    : "rounded-[length:var(--demo-naive-radius)]"

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span
          className={cn(
            "text-xs font-medium",
            isConcentric ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {isConcentric ? "Concentric" : "Naive (matching)"}
        </span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {isConcentric
            ? `max(0, ${outer} − ${padding}) = ${inner}px`
            : `inner = ${outer}px`}
        </span>
      </div>

      <div
        className="w-full bg-surface-3 shadow-surface-3 transition-[border-radius,padding] duration-(--duration-instant) ease-(--ease-standard)"
        data-concentric-demo={`${mode}-outer`}
        style={outerStyle}
      >
        {context === "card" ? (
          <div
            className={cn(
              "flex min-h-32 flex-col justify-between gap-4 border border-border/70 bg-muted/80 p-4",
              isConcentric && "rounded-concentric"
            )}
            data-concentric-demo={`${mode}-inner`}
            style={innerStyle}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                Nested panel
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full",
                  isConcentric ? "bg-primary" : "bg-muted-foreground/40"
                )}
              />
            </div>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {isConcentric
                ? inner === 0
                  ? "Clamped to 0px when padding ≥ outer."
                  : `Even ${padding}px band around every corner.`
                : "Corner gap thins along the 45° diagonal."}
            </p>
          </div>
        ) : context === "input" ? (
          <div className="flex flex-col gap-2">
            <Input
              aria-label={isConcentric ? "Concentric input" : "Naive input"}
              className={controlRadiusClass}
              defaultValue="prometheus.dev"
              readOnly
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                className={controlRadiusClass}
                size="sm"
                variant="primary"
              >
                Save
              </Button>
            </div>
          </div>
        ) : context === "media" ? (
          <div className="flex flex-col gap-2.5">
            <div
              className={cn(
                "overflow-hidden border border-border/60 bg-muted",
                isConcentric && "rounded-concentric"
              )}
              data-concentric-demo={`${mode}-inner`}
              style={innerStyle}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Coastal cliff preview"
                className="aspect-[16/10] w-full object-cover"
                src="/lightbox/coast-thumb.jpg"
              />
            </div>
            <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Coastline</span>
              <span className="font-mono tabular-nums">{inner}px</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            <div
              className={cn(
                "flex items-center justify-between bg-hover px-2.5 py-1.5 text-sm font-medium text-foreground",
                isConcentric && "rounded-concentric"
              )}
              data-concentric-demo={`${mode}-inner`}
              style={innerStyle}
            >
              <span>Duplicate</span>
              <span className="font-mono text-xs text-muted-foreground">⌘D</span>
            </div>
            <div
              className={cn(
                "flex items-center justify-between px-2.5 py-1.5 text-sm text-muted-foreground",
                isConcentric && "rounded-concentric"
              )}
              style={innerStyle}
            >
              <span>Move to archive</span>
              <span className="font-mono text-xs">⌘E</span>
            </div>
            <div
              className={cn(
                "flex items-center justify-between px-2.5 py-1.5 text-sm text-destructive",
                isConcentric && "rounded-concentric"
              )}
              style={innerStyle}
            >
              <span>Delete</span>
              <span className="font-mono text-xs">⌫</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function FoundationsConcentricRadius() {
  const [outer, setOuter] = React.useState(22)
  const [padding, setPadding] = React.useState(10)
  const [context, setContext] = React.useState<ConcentricContext>("card")

  const radiusClass = radiusUtilityFor(outer)
  const paddingClass = paddingUtilityFor(padding)
  const matchedPreset = CONCENTRIC_TOKEN_PRESETS.find((p) => p.px === outer)

  const code =
    context === "card"
      ? `<div className="${radiusClass} ${paddingClass} bg-surface-3 shadow-surface-3">
  <div className="rounded-concentric bg-muted p-4">Nested panel</div>
</div>`
      : context === "input"
        ? `<div className="${radiusClass} ${paddingClass} bg-surface-3 shadow-surface-3">
  <Input className="rounded-concentric" placeholder="prometheus.dev" />
</div>`
        : context === "media"
          ? `<div className="${radiusClass} ${paddingClass} bg-surface-3 shadow-surface-3">
  <img className="rounded-concentric w-full object-cover" src="/photo.jpg" alt="" />
</div>`
          : `<div className="${radiusClass} ${paddingClass} bg-surface-3 shadow-surface-3">
  <button className="rounded-concentric px-2.5 py-1.5 hover:bg-hover">Duplicate</button>
</div>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="items-stretch justify-start bg-surface-1/60">
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <ConcentricSpecimen
            context={context}
            mode="naive"
            outer={outer}
            padding={padding}
          />
          <ConcentricSpecimen
            context={context}
            mode="concentric"
            outer={outer}
            padding={padding}
          />
        </div>
      </PlaygroundStage>
      <div className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
        <Slider
          formatValue={(v) => `${v}px`}
          label="Outer radius"
          max={36}
          min={0}
          onChange={(v) => {
            if (typeof v === "number") setOuter(v)
          }}
          step={1}
          value={outer}
        />
        <Slider
          formatValue={(v) => `${v}px`}
          label="Padding"
          max={28}
          min={0}
          onChange={(v) => {
            if (typeof v === "number") setPadding(v)
          }}
          step={1}
          value={padding}
        />
      </div>
      <PlaygroundRow label="Token">
        <div className="flex w-full flex-wrap gap-1">
          {CONCENTRIC_TOKEN_PRESETS.map((preset) => {
            const active = matchedPreset?.value === preset.value
            return (
              <button
                aria-pressed={active}
                className={cn(
                  "flex-1 cursor-pointer rounded-sm px-2.5 py-1 font-mono text-xs transition-colors duration-(--duration-instant)",
                  active
                    ? "bg-secondary font-medium text-foreground shadow-surface-1"
                    : "text-muted-foreground hover:bg-hover hover:text-foreground"
                )}
                key={preset.value}
                onClick={() => setOuter(preset.px)}
                type="button"
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </PlaygroundRow>
      <PlaygroundRow label="Surface">
        <PlaygroundOptions
          label="Surface context"
          onValueChange={setContext}
          options={CONCENTRIC_CONTEXTS}
          value={context}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function FoundationsFocus() {
  return (
    <PreviewWell className="flex flex-wrap items-center gap-3 p-6">
      <span className="inline-flex h-8 items-center rounded-sm border border-border bg-background px-2.5 text-sm font-medium">
        Rest
      </span>
      <span className="inline-flex h-8 items-center rounded-sm border border-ring bg-background px-2.5 text-sm font-medium outline-none ring-3 ring-ring/50">
        Focus
      </span>
    </PreviewWell>
  )
}
