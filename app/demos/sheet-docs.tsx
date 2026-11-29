"use client"

import * as React from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const MODES = [
  { value: "resize", label: "Resize" },
  { value: "dismiss", label: "Drag to dismiss" },
] as const

const SIDES = [
  { value: "right", label: "Right" },
  { value: "left", label: "Left" },
  { value: "bottom", label: "Bottom" },
  { value: "top", label: "Top" },
] as const

type Mode = (typeof MODES)[number]["value"]
type Side = (typeof SIDES)[number]["value"]

const INSPECTOR_ROWS = [
  { label: "Surface", value: "Elevated +4" },
  { label: "Corners", value: "Squircle (14px)" },
  { label: "Touch fallback", value: "Centered grip" },
  { label: "Reduced motion", value: "Snap tracking" },
] as const

export function SheetDragHandleDemo() {
  const [mode, setMode] = React.useState<Mode>("resize")
  const [side, setSide] = React.useState<Side>("right")
  const isHorizontal = side === "left" || side === "right"
  const defaultSize = isHorizontal ? 384 : 300
  const [size, setSize] = React.useState(defaultSize)

  React.useEffect(() => {
    setSize(isHorizontal ? 384 : 300)
  }, [isHorizontal, side])

  const isResizable = mode === "resize"
  const dimensionLabel = isHorizontal ? "Width" : "Height"
  const code = isResizable
    ? `<Sheet>
  <SheetTrigger render={<Button />}>Open sheet</SheetTrigger>
  <SheetContent side="${side}" resizable defaultSize={${defaultSize}}>
    <SheetHeader>
      <SheetTitle>Inspector</SheetTitle>
      <SheetDescription>Drag the edge handle to resize.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>`
    : `<Sheet>
  <SheetTrigger render={<Button />}>Open sheet</SheetTrigger>
  <SheetContent side="${side}" showDragHandle>
    <SheetHeader>
      <SheetTitle>Inspector</SheetTitle>
      <SheetDescription>Pull the edge handle toward the window to dismiss.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="flex-col gap-4 py-12">
        <Sheet>
          <SheetTrigger render={<Button />}>
            Open {side} sheet
          </SheetTrigger>
          <SheetContent
            side={side}
            resizable={isResizable}
            showDragHandle
            defaultSize={defaultSize}
            minSize={isHorizontal ? 280 : 200}
            maxSize={isHorizontal ? 640 : 480}
            onSizeChange={setSize}
          >
            <SheetHeader className={side === "right" ? "pl-6" : side === "left" ? "pr-6" : side === "bottom" ? "pt-6" : undefined}>
              <SheetTitle>Inspector</SheetTitle>
              <SheetDescription>
                {isResizable
                  ? "Move your cursor along the inner edge to track the grip. Drag to resize, double-click to reset, or focus and use arrow keys."
                  : "Move your cursor along the inner edge to track the grip. Pull toward the docked edge to dismiss, or focus and press Enter."}
              </SheetDescription>
            </SheetHeader>

            <div
              className={
                side === "right"
                  ? "flex flex-col gap-2 px-4 pl-6"
                  : side === "left"
                    ? "flex flex-col gap-2 px-4 pr-6"
                    : "flex flex-col gap-2 px-4"
              }
            >
              {isResizable ? (
                <div className="flex items-baseline justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                  <span className="text-xs text-muted-foreground">
                    {dimensionLabel}
                  </span>
                  <span className="font-mono text-sm font-medium text-foreground tabular-nums">
                    {size}px
                  </span>
                </div>
              ) : null}

              <dl className="divide-y divide-border rounded-lg border border-border">
                {INSPECTOR_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-3 py-2 text-xs"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-medium text-foreground">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <SheetFooter className={side === "right" ? "pl-6" : side === "left" ? "pr-6" : side === "top" ? "pb-6" : undefined}>
              <SheetClose render={<Button variant="outlined" size="sm" />}>
                Done
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        <p className="text-xs text-muted-foreground tabular-nums">
          {isResizable
            ? `${dimensionLabel}: ${size}px · hover edge to track, drag to resize`
            : `Side: ${side} · hover edge to track, drag toward edge to dismiss`}
        </p>
      </PlaygroundStage>

      <PlaygroundRow label="Mode">
        <PlaygroundOptions
          label="Handle mode"
          options={MODES}
          value={mode}
          onValueChange={setMode}
        />
      </PlaygroundRow>

      <PlaygroundRow label="Side">
        <PlaygroundOptions
          label="Sheet side"
          options={SIDES}
          value={side}
          onValueChange={setSide}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
