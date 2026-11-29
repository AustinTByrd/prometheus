"use client"

import * as React from "react"
import { ArrowPathIcon } from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import {
  Highlight,
  highlightVariants,
  type HighlightColor,
  type HighlightVariant,
} from "@/components/ui/highlight"
import { Slider } from "@/components/ui/slider"
import { chartPalette } from "@/lib/chart-palette"

const VARIANT_OPTIONS = highlightVariants.map((value) => ({
  value,
  label: value,
}))

const COLOR_OPTIONS: readonly { value: HighlightColor; label: string }[] = [
  { value: "sand", label: "sand" },
  { value: "amber", label: "amber" },
  { value: "terracotta", label: "terracotta" },
  { value: "sage", label: "sage" },
  { value: "blue", label: "blue" },
  { value: "plum", label: "plum" },
  { value: "primary", label: "primary" },
]

const ANIMATE_OPTIONS = [
  { value: "static", label: "Static" },
  { value: "animate", label: "Draw in" },
] as const

export function HighlightPlaygroundDemo() {
  const [variant, setVariant] = React.useState<HighlightVariant>("marker")
  const [color, setColor] = React.useState<HighlightColor>("sand")
  const [motionMode, setMotionMode] = React.useState<"static" | "animate">(
    "static",
  )
  const [runId, setRunId] = React.useState(0)

  const animate = motionMode === "animate"

  const propsList = [
    variant !== "marker" && `variant="${variant}"`,
    color !== "sand" && `color="${color}"`,
    animate && "animate",
  ].filter(Boolean)

  const openTag = propsList.length
    ? `<Highlight ${propsList.join(" ")}>`
    : "<Highlight>"

  const code = `import { Highlight } from "@/components/ui/highlight"

<p className="font-display text-2xl">
  Design systems keep the{" "}
  ${openTag}quiet decisions</Highlight>{" "}
  consistent across every screen.
</p>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="min-h-44 flex-col gap-5 text-center">
        <p className="font-display max-w-md text-2xl text-foreground">
          Design systems keep the{" "}
          <Highlight
            animate={animate}
            color={color}
            key={`${variant}-${color}-${motionMode}-${runId}`}
            variant={variant}
          >
            quiet decisions
          </Highlight>{" "}
          consistent across every screen.
        </p>
        <p className="max-w-md text-sm text-foreground/80">
          Set inside body copy, the same{" "}
          <Highlight
            animate={animate}
            color={color}
            delay={animate ? 140 : 0}
            key={`body-${variant}-${color}-${motionMode}-${runId}`}
            variant={variant}
          >
            inline SVG mark
          </Highlight>{" "}
          stays crisp behind the glyphs without hiding behind the card surface.
        </p>
      </PlaygroundStage>
      <PlaygroundRow label="variant">
        <PlaygroundOptions
          label="Highlight variant"
          onValueChange={setVariant}
          options={VARIANT_OPTIONS}
          value={variant}
        />
      </PlaygroundRow>
      <PlaygroundRow label="color">
        <PlaygroundOptions
          label="Highlight color"
          onValueChange={setColor}
          options={COLOR_OPTIONS}
          value={color}
        />
      </PlaygroundRow>
      <PlaygroundRow label="motion">
        <PlaygroundOptions
          label="Highlight draw-in motion"
          onValueChange={(next) => {
            setMotionMode(next)
            if (next === "animate") setRunId((n) => n + 1)
          }}
          options={ANIMATE_OPTIONS}
          value={motionMode}
        />
        <Button
          disabled={!animate}
          onClick={() => setRunId((n) => n + 1)}
          size="sm"
          variant="ghost"
        >
          <ArrowPathIcon data-icon="inline-start" />
          Replay
        </Button>
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function HighlightVariantsDemo() {
  return (
    <PlaygroundFigure
      code={`<Highlight variant="marker" color="sand">marker</Highlight>
<Highlight variant="brush" color="terracotta">brush</Highlight>
<Highlight variant="underline" color="blue">underline</Highlight>
<Highlight variant="circle" color="sage">circle</Highlight>`}
    >
      <PlaygroundStage className="flex-col items-start gap-6 px-8 py-9">
        <p className="font-display text-2xl leading-snug text-foreground">
          Use <Highlight color="sand" variant="marker">marker</Highlight> for
          warm emphasis,{" "}
          <Highlight color="terracotta" variant="brush">brush</Highlight> for
          an expressive sweep,{" "}
          <Highlight color="blue" variant="underline">underline</Highlight> for
          a quiet pen stroke, and{" "}
          <Highlight color="sage" variant="circle">circle</Highlight> to loop a
          single focal word.
        </p>
        <div className="grid w-full grid-cols-2 gap-3 border-t border-border/60 pt-5 sm:grid-cols-4">
          {(
            [
              { variant: "marker", color: "sand", caption: "Chisel swipe" },
              { variant: "brush", color: "terracotta", caption: "Ink brush" },
              { variant: "underline", color: "blue", caption: "Curved pen" },
              { variant: "circle", color: "sage", caption: "Editorial loop" },
            ] as const
          ).map((item) => (
            <div className="flex flex-col items-start gap-1.5" key={item.variant}>
              <span className="text-base font-medium text-foreground">
                <Highlight color={item.color} variant={item.variant}>
                  {item.variant}
                </Highlight>
              </span>
              <span className="text-xs text-muted-foreground">
                {item.caption}
              </span>
            </div>
          ))}
        </div>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}

export function HighlightMultilineDemo() {
  const [widthPx, setWidthPx] = React.useState(290)
  const [variant, setVariant] = React.useState<HighlightVariant>("marker")

  const code = `<p className="max-w-xs text-base">
  Good editorial highlights follow{" "}
  <Highlight variant="${variant}" color="${variant === "underline" ? "blue" : variant === "brush" ? "amber" : "sand"}">
    phrases that wrap naturally across two or three lines
  </Highlight>{" "}
  without painting a single giant rectangle.
</p>`

  const color: HighlightColor =
    variant === "underline"
      ? "blue"
      : variant === "brush"
        ? "amber"
        : variant === "circle"
          ? "terracotta"
          : "sand"

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="min-h-48 py-8">
        <div
          className="rounded-xl border border-dashed border-border/80 bg-background/60 p-4 transition-[max-width] duration-(--duration-fast) ease-(--ease-standard)"
          style={{ width: "100%", maxWidth: `${widthPx}px` }}
        >
          <p className="text-base text-foreground/90">
            Good editorial highlights follow{" "}
            <Highlight color={color} variant={variant}>
              phrases that wrap naturally across two or three lines
            </Highlight>{" "}
            without painting a single giant rectangle over unrelated text.
          </p>
        </div>
      </PlaygroundStage>
      <div className="border-t border-border p-3">
        <Slider
          formatValue={(value) => `${value}px`}
          label="Container width"
          max={440}
          min={200}
          onChange={(value) => setWidthPx(value as number)}
          step={5}
          value={widthPx}
        />
      </div>
      <PlaygroundRow label="variant">
        <PlaygroundOptions
          label="Multi-line highlight variant"
          onValueChange={setVariant}
          options={VARIANT_OPTIONS}
          value={variant}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function HighlightColorsDemo() {
  return (
    <PlaygroundFigure
      code={`<Highlight color="sand">sand</Highlight>
<Highlight color="amber">amber</Highlight>
<Highlight color="terracotta">terracotta</Highlight>
<Highlight color="sage">sage</Highlight>
<Highlight color="blue">blue</Highlight>
<Highlight color="plum">plum</Highlight>
<Highlight color="primary">primary</Highlight>
<Highlight color="oklch(0.72 0.14 210)">custom CSS color</Highlight>`}
    >
      <PlaygroundStage className="flex-col items-start gap-5 px-8 py-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-base text-foreground">
          {chartPalette.map((hue) => (
            <Highlight color={hue} key={hue} variant="marker">
              {hue}
            </Highlight>
          ))}
          <Highlight color="primary" variant="marker">
            primary
          </Highlight>
          <Highlight color="oklch(0.72 0.14 210)" variant="marker">
            custom CSS
          </Highlight>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border/60 pt-5 text-base text-foreground">
          {chartPalette.map((hue) => (
            <Highlight color={hue} key={`u-${hue}`} variant="underline">
              {hue}
            </Highlight>
          ))}
          <Highlight color="primary" variant="underline">
            primary
          </Highlight>
          <Highlight color="oklch(0.72 0.14 210)" variant="underline">
            custom CSS
          </Highlight>
        </div>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}

export function HighlightMotionDemo() {
  const [runId, setRunId] = React.useState(0)

  return (
    <PlaygroundFigure
      code={`<p className="text-base">
  <Highlight animate color="sand">
    Wrapped highlights sweep line by line
  </Highlight>{" "}
  with a subtle stagger, then{" "}
  <Highlight animate color="terracotta" delay={260} variant="underline">
    settle in place
  </Highlight>{" "}
  while reduced motion shows the final mark immediately.
</p>`}
    >
      <PlaygroundStage className="flex-col items-start gap-4 px-8 py-9">
        <p className="max-w-sm text-base text-foreground/90" key={runId}>
          <Highlight animate color="sand" variant="marker">
            Wrapped highlights sweep smoothly from one line to the next
          </Highlight>{" "}
          with a subtle stagger, then{" "}
          <Highlight animate color="terracotta" delay={240} variant="underline">
            settle in place
          </Highlight>{" "}
          and{" "}
          <Highlight animate color="sage" delay={380} variant="circle">
            stay put
          </Highlight>
          .
        </p>
      </PlaygroundStage>
      <PlaygroundRow>
        <span className="flex-1 pl-1 text-xs text-muted-foreground">
          Respects <code>prefers-reduced-motion: reduce</code>
        </span>
        <Button onClick={() => setRunId((n) => n + 1)} size="sm">
          <ArrowPathIcon data-icon="inline-start" />
          Replay draw-in
        </Button>
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
