"use client"

import * as React from "react"
import {
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CubeTransparentIcon,
  InformationCircleIcon,
  PauseIcon,
  PlayIcon,
  Square2StackIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Badge, type ChartColor } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ATTENTION_LAYERS,
  getAttentionLayer,
  type AttentionLayerId,
} from "@/lib/attention-layers"
import { duration } from "@/lib/motion"
import { spring } from "@/lib/springs"
import {
  SURFACE_OFFSET,
  SURFACE_SHADOW_LEVEL,
  surfaceClasses,
} from "@/lib/surface-classes"
import { SurfaceProvider } from "@/lib/surface-context"
import { cn } from "@/lib/utils"

/** Keeps SSR and first client paint identical before applying reduced-motion UI swaps. */
function useHydratedReducedMotion() {
  const prefersReduced = useReducedMotion()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  return mounted && Boolean(prefersReduced)
}

const LAYER_OPTIONS = ATTENTION_LAYERS.map((layer) => ({
  value: layer.id,
  label: layer.shortLabel,
}))

type WorkspaceItem = {
  id: string
  title: string
  meta: string
  badge: string
  badgeColor: ChartColor
  shortcut: string
  tooltip: string
  summary: string
  specs: { label: string; value: string }[]
  nestedAction: string
}

const WORKSPACE_ITEMS: readonly WorkspaceItem[] = [
  {
    id: "elevation",
    title: "Surface elevation",
    meta: "surface-1 -> 8",
    badge: "Ready",
    badgeColor: "sage",
    shortcut: "E",
    tooltip: "Lifts +2 or +4 from substrate",
    summary:
      "Overlays climb from whatever surface opened them so nested menus stay legible in light and dark mode.",
    specs: [
      { label: "Tooltip / Menu", value: "+2 · shadow-3" },
      { label: "Drawer / Dialog", value: "+4 · shadow-5" },
      { label: "Nested in +4", value: "surface-7" },
    ],
    nestedAction: "Inspect substrate",
  },
  {
    id: "tooltip-timing",
    title: "Tooltip grouping",
    meta: "0ms · 400ms group",
    badge: "Review",
    badgeColor: "amber",
    shortcut: "T",
    tooltip: "Opens at 0ms; instant on focus",
    summary:
      "Hover hints leave the background completely untouched and never take keyboard focus away from the trigger.",
    specs: [
      { label: "Enter duration", value: "120ms instant" },
      { label: "Backdrop", value: "None · active" },
      { label: "Dismiss", value: "Blur or Esc" },
    ],
    nestedAction: "Check group timeout",
  },
  {
    id: "focus-boundary",
    title: "Dialog boundary",
    meta: "Modal · scrim",
    badge: "Decision",
    badgeColor: "blue",
    shortcut: "D",
    tooltip: "Traps Tab and restores focus",
    summary:
      "Reserve modal dialogs for commitments that cannot happen beside the canvas. Always pair with an explicit exit.",
    specs: [
      { label: "Backdrop", value: "Scrim + blur" },
      { label: "Focus order", value: "Trapped inside" },
      { label: "Dismiss", value: "Cancel or Esc" },
    ],
    nestedAction: "Preview nested menu",
  },
] as const

function IsometricPlaneGlyph({ id }: { id: AttentionLayerId }) {
  if (id === "canvas") {
    return (
      <div className="flex h-full flex-col gap-2 p-3">
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-14 rounded-full bg-foreground/25" />
          <div className="flex gap-1">
            <span className="size-1.5 rounded-full bg-foreground/20" />
            <span className="size-1.5 rounded-full bg-foreground/20" />
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1.5">
          <div className="rounded-md bg-surface-2 shadow-surface-2" />
          <div className="rounded-md bg-surface-2 shadow-surface-2" />
          <div className="rounded-md bg-surface-2 shadow-surface-2" />
        </div>
        <div className="h-2 w-2/3 rounded-full bg-foreground/12" />
      </div>
    )
  }

  if (id === "tooltip") {
    return (
      <div className="relative flex h-full items-center justify-center p-3">
        <div className="flex flex-col items-center gap-1.5">
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1",
              surfaceClasses(3, 3),
            )}
          >
            <span className="h-1.5 w-14 rounded-full bg-foreground/45" />
            <span className="rounded-xs bg-muted px-1 py-0.5 font-mono text-[9px] leading-none text-muted-foreground">
              E
            </span>
          </div>
          <span className="size-1.5 rotate-45 bg-surface-3 shadow-surface-2" />
          <span className="size-2 rounded-full bg-primary/70" />
        </div>
      </div>
    )
  }

  if (id === "drawer") {
    return (
      <div className="relative flex h-full justify-end p-1.5">
        <div
          className={cn(
            "flex h-full w-[48%] flex-col justify-between rounded-lg p-2.5",
            surfaceClasses(5, 5),
          )}
        >
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-10 rounded-full bg-foreground/45" />
            <span className="size-2 rounded-full bg-foreground/20" />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="h-1.5 w-full rounded-full bg-foreground/18" />
            <span className="h-1.5 w-4/5 rounded-full bg-foreground/15" />
            <span className="h-1.5 w-3/5 rounded-full bg-foreground/12" />
          </div>
          <div className="h-3 w-12 self-end rounded-xs bg-primary/75" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full items-center justify-center rounded-[inherit] bg-foreground/[0.06] p-3 dark:bg-black/30">
      <div
        className={cn(
          "flex w-[68%] flex-col gap-2 rounded-lg p-2.5",
          surfaceClasses(5, 5),
        )}
      >
        <span className="h-1.5 w-14 rounded-full bg-foreground/50" />
        <div className="flex flex-col gap-1">
          <span className="h-1.5 w-full rounded-full bg-foreground/18" />
          <span className="h-1.5 w-3/4 rounded-full bg-foreground/14" />
        </div>
        <div className="flex justify-end gap-1 pt-0.5">
          <span className="h-2.5 w-7 rounded-xs bg-muted" />
          <span className="h-2.5 w-9 rounded-xs bg-primary" />
        </div>
      </div>
    </div>
  )
}

function LayerTelemetryBar({
  layer,
}: {
  layer: ReturnType<typeof getAttentionLayer>
}) {
  return (
    <div
      aria-live="polite"
      className="grid grid-cols-2 gap-3 border-t border-border bg-surface-2/60 px-4 py-3 text-xs sm:grid-cols-4"
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Surface</span>
        <span className="font-mono whitespace-nowrap text-foreground">
          surface-{layer.surfaceLevel} ({layer.offsetLabel})
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Shadow</span>
        <span className="font-mono whitespace-nowrap text-foreground">
          {layer.shadowLabel}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Backdrop</span>
        <span className="whitespace-nowrap text-foreground">
          {layer.backdrop}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Focus</span>
        <span className="whitespace-nowrap text-foreground">{layer.focus}</span>
      </div>
    </div>
  )
}

export function AttentionStackDemo() {
  const reducedMotion = useHydratedReducedMotion()
  const [selected, setSelected] = React.useState<AttentionLayerId>("drawer")
  const [expanded, setExpanded] = React.useState(true)

  const active = getAttentionLayer(selected)
  const activeIndex = ATTENTION_LAYERS.findIndex((l) => l.id === selected)

  const planeTransition = reducedMotion
    ? { duration: duration.instant / 1000 }
    : spring.slow

  return (
    <PlaygroundFigure>
      <SurfaceProvider value={1}>
        <div className="relative bg-surface-1 p-5 sm:p-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {reducedMotion ? "Reduced motion · flat stack" : "Isometric stack"}
            </span>
            {!reducedMotion ? (
              <Button
                aria-pressed={expanded}
                className="min-w-[7.25rem]"
                onClick={() => setExpanded((prev) => !prev)}
                size="xs"
                variant="ghost"
              >
                <Square2StackIcon data-icon="inline-start" />
                {expanded ? "Compact stack" : "Expand stack"}
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">
                Reduced motion
              </span>
            )}
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center justify-center">
              {reducedMotion ? (
                <div
                  aria-label="Attention layer stack"
                  className="flex w-full max-w-xs flex-col-reverse gap-2"
                  role="listbox"
                >
                  {ATTENTION_LAYERS.map((layer) => {
                    const isActive = layer.id === selected
                    return (
                      <button
                        aria-selected={isActive}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-opacity duration-(--duration-instant) outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          surfaceClasses(layer.surfaceLevel, layer.shadowLevel),
                          isActive
                            ? "opacity-100 ring-1 ring-foreground/30"
                            : "opacity-65 hover:opacity-90",
                        )}
                        key={layer.id}
                        onClick={() => setSelected(layer.id)}
                        role="option"
                        type="button"
                      >
                        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            0{layer.step}
                          </span>
                          {layer.label}
                        </span>
                        <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                          surface-{layer.surfaceLevel}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div
                  className="relative flex h-60 w-full max-w-[19rem] items-center justify-center sm:h-68"
                  style={{ perspective: "1000px" }}
                >
                  <div
                    className="relative h-28 w-44 sm:h-32 sm:w-52"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: "rotateX(54deg) rotateZ(-34deg)",
                    }}
                  >
                    {ATTENTION_LAYERS.map((layer, index) => {
                      const isActive = layer.id === selected
                      const isAbove = index > activeIndex
                      const baseGap = expanded ? 36 : 18
                      const baseZ = (index - 1.5) * baseGap
                      const zOffset =
                        baseZ +
                        (isActive ? 8 : 0) +
                        (isAbove ? (expanded ? 20 : 12) : 0)
                      const opacity = isActive ? 1 : isAbove ? 0.28 : 0.78

                      return (
                        <motion.button
                          animate={{
                            z: zOffset,
                            opacity,
                            scale: isActive ? 1.03 : 1,
                          }}
                          aria-label={`Inspect ${layer.label} layer`}
                          aria-pressed={isActive}
                          className={cn(
                            "absolute inset-0 cursor-pointer rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                            layer.id === "canvas"
                              ? "border border-border bg-surface-1 shadow-surface-2"
                              : layer.id === "tooltip" || layer.id === "drawer"
                                ? "border border-dashed border-foreground/20 bg-surface-1/55 dark:bg-surface-2/40"
                                : "border border-foreground/20 bg-surface-1/35 dark:bg-surface-2/30",
                            isActive && "ring-1 ring-foreground/35",
                          )}
                          initial={false}
                          key={layer.id}
                          onClick={() => setSelected(layer.id)}
                          style={{
                            transformStyle: "preserve-3d",
                          }}
                          transition={planeTransition}
                          type="button"
                        >
                          <IsometricPlaneGlyph id={layer.id} />
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 sm:w-52 sm:shrink-0">
              <p className="px-2 text-xs text-muted-foreground">
                Select a layer to isolate
              </p>
              <div className="flex flex-col-reverse gap-1">
                {ATTENTION_LAYERS.map((layer) => {
                  const isActive = layer.id === selected
                  return (
                    <button
                      aria-pressed={isActive}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-sm transition-[background-color,color] duration-(--duration-fast) ease-(--ease-standard) outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        isActive
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-hover hover:text-foreground",
                      )}
                      key={layer.id}
                      onClick={() => setSelected(layer.id)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full transition-colors",
                            isActive ? "bg-foreground" : "bg-foreground/25",
                          )}
                        />
                        <span>{layer.label}</span>
                      </span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {layer.offsetLabel === "0" ? "L1" : layer.offsetLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 min-h-[5.75rem] px-2 text-xs leading-relaxed text-muted-foreground">
                {active.guidance}
              </p>
            </div>
          </div>
        </div>
      </SurfaceProvider>

      <PlaygroundRow label="layer">
        <PlaygroundOptions
          label="Stack layer"
          onValueChange={setSelected}
          options={LAYER_OPTIONS}
          value={selected}
        />
      </PlaygroundRow>

      <LayerTelemetryBar layer={active} />
    </PlaygroundFigure>
  )
}

const LAYER_SEQUENCE: readonly AttentionLayerId[] = [
  "canvas",
  "tooltip",
  "drawer",
  "dialog",
]

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
}

export function AttentionExplorerDemo() {
  const reducedMotion = useHydratedReducedMotion()
  const [layer, setLayer] = React.useState<AttentionLayerId>("drawer")
  const [selectedItemId, setSelectedItemId] = React.useState<string>(
    WORKSPACE_ITEMS[0].id,
  )
  const [nestedMenuOpen, setNestedMenuOpen] = React.useState(false)
  const [depthView, setDepthView] = React.useState(false)
  const [playing, setPlaying] = React.useState(false)
  const [published, setPublished] = React.useState(false)

  const dialogRef = React.useRef<HTMLDivElement>(null)
  const shouldMoveFocusToDialog = React.useRef(false)
  const lastTriggerRef = React.useRef<HTMLElement | null>(null)

  const activeLayer = getAttentionLayer(layer)
  const selectedItem =
    WORKSPACE_ITEMS.find((item) => item.id === selectedItemId) ??
    WORKSPACE_ITEMS[0]

  const isTooltip = layer === "tooltip"
  const isDrawer = layer === "drawer" || layer === "dialog"
  const isDialog = layer === "dialog"
  const showTilt = depthView && !reducedMotion

  const selectLayer = React.useCallback(
    (next: AttentionLayerId, options?: { moveFocus?: boolean }) => {
      setPlaying(false)
      setPublished(false)
      if (next !== "drawer") {
        setNestedMenuOpen(false)
      }
      if (next === "dialog" && options?.moveFocus) {
        if (document.activeElement instanceof HTMLElement) {
          lastTriggerRef.current = document.activeElement
        }
        shouldMoveFocusToDialog.current = true
      } else {
        shouldMoveFocusToDialog.current = false
      }
      setLayer(next)
    },
    [],
  )

  const dismissDialog = React.useCallback(
    (target: AttentionLayerId = "drawer") => {
      selectLayer(target)
      const previous = lastTriggerRef.current
      lastTriggerRef.current = null
      if (previous && previous.isConnected) {
        window.requestAnimationFrame(() => {
          previous.focus({ preventScroll: true })
        })
      }
    },
    [selectLayer],
  )

  React.useEffect(() => {
    if (!isDialog || !shouldMoveFocusToDialog.current) return
    shouldMoveFocusToDialog.current = false
    const node = dialogRef.current
    if (!node) return
    const focusables = getFocusableElements(node)
    const target = focusables[focusables.length - 1] ?? node
    target.focus({ preventScroll: true })
  }, [isDialog])

  React.useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setLayer((current) => {
        const index = LAYER_SEQUENCE.indexOf(current)
        const next = LAYER_SEQUENCE[(index + 1) % LAYER_SEQUENCE.length]
        if (next !== "drawer") setNestedMenuOpen(false)
        return next
      })
    }, 2400)
    return () => window.clearInterval(timer)
  }, [playing])

  React.useEffect(() => {
    if (!published) return
    const timer = window.setTimeout(() => setPublished(false), 2600)
    return () => window.clearTimeout(timer)
  }, [published])

  React.useEffect(() => {
    if (layer === "canvas" && !nestedMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (nestedMenuOpen) {
        setNestedMenuOpen(false)
        return
      }
      if (layer === "dialog") {
        dismissDialog("drawer")
      } else if (layer === "drawer" || layer === "tooltip") {
        selectLayer("canvas")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [layer, nestedMenuOpen, dismissDialog, selectLayer])

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return
    const node = dialogRef.current
    if (!node) return
    const focusables = getFocusableElements(node)
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  const instantFade = { duration: duration.instant / 1000 }
  const layoutTransition = reducedMotion ? instantFade : spring.moderate

  return (
    <PlaygroundFigure>
      <SurfaceProvider value={1}>
        <div
          aria-label="Interactive attention and layering workspace"
          className="relative overflow-hidden bg-surface-1 p-4 sm:p-6"
          style={{ perspective: "1100px" }}
        >
          <motion.div
            animate={{
              rotateX: showTilt ? 14 : 0,
              rotateY: showTilt ? -10 : 0,
              scale: showTilt ? 0.93 : 1,
            }}
            className="relative min-h-[23rem] rounded-xl sm:min-h-[24rem]"
            style={{ transformStyle: showTilt ? "preserve-3d" : "flat" }}
            transition={reducedMotion ? instantFade : spring.slow}
          >
            {/* LAYER 1: BASE CANVAS */}
            <motion.div
              animate={{
                opacity: isDialog ? 0.42 : isDrawer ? 0.64 : 1,
                scale: reducedMotion ? 1 : isDialog ? 0.988 : 1,
              }}
              aria-hidden={isDialog || undefined}
              className={cn(
                "relative flex min-h-[23rem] flex-col justify-between rounded-xl border border-border bg-surface-1 p-4 sm:min-h-[24rem] sm:p-5",
                isDialog && "pointer-events-none select-none",
              )}
              inert={isDialog || undefined}
              transition={layoutTransition}
            >
              <motion.div
                animate={{
                  x: reducedMotion ? 0 : isDrawer ? -6 : 0,
                }}
                className="flex flex-col gap-5"
                transition={layoutTransition}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Release checklist
                    </span>
                    <Badge>{WORKSPACE_ITEMS.length} specs</Badge>
                  </div>
                  <div
                    className={cn(
                      "flex items-center gap-1.5 transition-opacity duration-(--duration-fast)",
                      isDrawer && "pointer-events-none opacity-0",
                    )}
                  >
                    {published ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">
                        <CheckCircleIcon className="size-3.5 text-primary" />
                        Published
                      </span>
                    ) : null}
                    <Button
                      onClick={() => selectLayer("dialog", { moveFocus: true })}
                      size="xs"
                      tabIndex={isDrawer ? -1 : undefined}
                      variant="default"
                    >
                      Publish
                    </Button>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex flex-col gap-2.5 transition-[padding] duration-(--duration-standard) ease-(--ease-standard)",
                    isDrawer && "sm:pr-[15.25rem]",
                  )}
                >
                  {WORKSPACE_ITEMS.map((item) => {
                    const isSelected = item.id === selectedItem.id
                    const showTooltipHere = isTooltip && isSelected

                    return (
                      <div
                        className={cn(
                          "relative rounded-xl bg-surface-2 p-3 shadow-surface-2 transition-[background-color,box-shadow] duration-(--duration-fast) ease-(--ease-standard)",
                          isSelected &&
                            (isTooltip || isDrawer) &&
                            "ring-1 ring-foreground/20",
                        )}
                        key={item.id}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                            onClick={() => {
                              setSelectedItemId(item.id)
                              if (layer === "canvas") {
                                selectLayer("drawer")
                              } else if (layer === "tooltip") {
                                setPlaying(false)
                              } else if (layer === "drawer") {
                                setNestedMenuOpen(false)
                              }
                            }}
                            type="button"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {item.title}
                                </p>
                                {!isDrawer ? (
                                  <Badge color={item.badgeColor}>
                                    {item.badge}
                                  </Badge>
                                ) : null}
                              </div>
                              <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                                {item.meta}
                              </p>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            {/* LAYER 2: SUBTLE HOVER / TOOLTIP anchored directly beside its trigger */}
                            <div className="relative flex items-center">
                              <AnimatePresence>
                                {showTooltipHere ? (
                                  <motion.div
                                    animate={{
                                      opacity: 1,
                                      x: 0,
                                      scale: 1,
                                      z: showTilt ? 30 : 0,
                                    }}
                                    className="pointer-events-none absolute top-1/2 right-full z-20 mr-2 flex -translate-y-1/2 items-center"
                                    exit={{
                                      opacity: 0,
                                      x: reducedMotion ? 0 : 4,
                                      scale: reducedMotion ? 1 : 0.97,
                                    }}
                                    initial={{
                                      opacity: 0,
                                      x: reducedMotion ? 0 : 4,
                                      scale: reducedMotion ? 1 : 0.97,
                                    }}
                                    role="tooltip"
                                    transition={instantFade}
                                  >
                                    <div
                                      className={cn(
                                        "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs whitespace-nowrap text-foreground",
                                        surfaceClasses(
                                          1 + SURFACE_OFFSET.tooltip,
                                          SURFACE_SHADOW_LEVEL.tooltip,
                                        ),
                                      )}
                                    >
                                      <span>{item.tooltip}</span>
                                      <kbd className="shrink-0 rounded-xs bg-muted px-1 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
                                        {item.shortcut}
                                      </kbd>
                                    </div>
                                    <span
                                      aria-hidden="true"
                                      className="-ml-1 size-2 rotate-45 bg-surface-3 shadow-surface-2"
                                    />
                                  </motion.div>
                                ) : null}
                              </AnimatePresence>

                              <Button
                                aria-label={`Show tooltip for ${item.title}`}
                                aria-pressed={showTooltipHere}
                                onClick={() => {
                                  setSelectedItemId(item.id)
                                  selectLayer(
                                    showTooltipHere ? "canvas" : "tooltip",
                                  )
                                }}
                                onMouseEnter={() => {
                                  if (isTooltip) {
                                    setSelectedItemId(item.id)
                                    setPlaying(false)
                                  }
                                }}
                                size="icon-xs"
                                variant="ghost"
                              >
                                <InformationCircleIcon />
                              </Button>
                            </div>

                            <Button
                              aria-label={`Inspect ${item.title} in drawer`}
                              onClick={() => {
                                setSelectedItemId(item.id)
                                selectLayer("drawer")
                              }}
                              size="icon-xs"
                              variant="ghost"
                            >
                              <ChevronRightIcon />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>

              <div className="flex items-center gap-2 pt-3 text-xs text-muted-foreground">
                {showTilt ? (
                  <span className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-foreground">
                    L1 · surface-1
                  </span>
                ) : (
                  <span>
                    Click an item to open the drawer, or{" "}
                    <span className="font-medium text-foreground">i</span> for a
                    tooltip.
                  </span>
                )}
              </div>
            </motion.div>

            {/* LAYER 3: NON-MODAL DRAWER / SIDE PANEL */}
            <AnimatePresence>
              {isDrawer ? (
                <motion.aside
                  animate={{
                    opacity: isDialog ? 0.25 : 1,
                    x: 0,
                    scale: reducedMotion ? 1 : isDialog ? 0.985 : 1,
                    z: showTilt ? 40 : 0,
                  }}
                  aria-hidden={isDialog || undefined}
                  aria-label="Non-modal inspector drawer"
                  className={cn(
                    "absolute inset-y-2 right-2 z-30 flex w-[min(84%,15.5rem)] flex-col justify-between rounded-xl p-4",
                    surfaceClasses(
                      1 + SURFACE_OFFSET.dialog,
                      SURFACE_SHADOW_LEVEL.dialog,
                    ),
                    isDialog && "pointer-events-none select-none",
                  )}
                  exit={{
                    opacity: 0,
                    x: reducedMotion ? 0 : 24,
                  }}
                  inert={isDialog || undefined}
                  initial={{
                    opacity: 0,
                    x: reducedMotion ? 0 : 24,
                  }}
                  transition={layoutTransition}
                >
                  <SurfaceProvider value={1 + SURFACE_OFFSET.dialog}>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              Drawer · +4
                            </span>
                            {showTilt ? (
                              <span className="rounded-xs bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">
                                surface-5
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-sm font-medium text-foreground">
                            {selectedItem.title}
                          </p>
                        </div>
                        <Button
                          aria-label="Close drawer"
                          onClick={() => selectLayer("canvas")}
                          size="icon-xs"
                          variant="ghost"
                        >
                          <XMarkIcon />
                        </Button>
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {selectedItem.summary}
                      </p>

                      {/* Nested +2 menu opens downward over the specs like a standard dropdown */}
                      <div className="relative">
                        <Button
                          aria-expanded={nestedMenuOpen}
                          className="w-full justify-between"
                          onClick={() => setNestedMenuOpen((prev) => !prev)}
                          size="xs"
                          variant="outlined"
                        >
                          <span>{selectedItem.nestedAction}</span>
                          <span className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                            +2
                            <ChevronDownIcon
                              className={cn(
                                "size-3 transition-transform duration-(--duration-fast)",
                                nestedMenuOpen && "rotate-180",
                              )}
                            />
                          </span>
                        </Button>
                        <AnimatePresence>
                          {nestedMenuOpen ? (
                            <motion.div
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              className={cn(
                                "absolute inset-x-0 top-full z-20 mt-1.5 rounded-lg p-1.5 text-xs ring-1 ring-foreground/12",
                                surfaceClasses(7, SURFACE_SHADOW_LEVEL.menu),
                              )}
                              exit={{
                                opacity: 0,
                                y: reducedMotion ? 0 : -4,
                                scale: reducedMotion ? 1 : 0.98,
                              }}
                              initial={{
                                opacity: 0,
                                y: reducedMotion ? 0 : -4,
                                scale: reducedMotion ? 1 : 0.98,
                              }}
                              role="menu"
                              transition={instantFade}
                            >
                              <div className="flex items-center justify-between rounded-sm bg-hover px-2 py-1 text-foreground">
                                <span>Lifted to surface-7</span>
                                <CheckIcon className="size-3.5" />
                              </div>
                              <div className="flex items-center justify-between rounded-sm px-2 py-1 text-muted-foreground">
                                <span>Shadow fixed at level 3</span>
                                <span className="font-mono text-[10px]">
                                  +2
                                </span>
                              </div>
                              <p className="border-t border-border/70 px-2 pt-1.5 pb-0.5 text-[11px] text-muted-foreground">
                                Inherits substrate from Drawer (surface-5).
                              </p>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>

                      <dl className="flex flex-col gap-1.5 border-t border-border pt-2.5 text-xs">
                        {selectedItem.specs.map((spec) => (
                          <div
                            className="flex items-baseline justify-between gap-2"
                            key={spec.label}
                          >
                            <dt className="text-muted-foreground">
                              {spec.label}
                            </dt>
                            <dd className="text-right font-mono text-[11px] whitespace-nowrap text-foreground">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-3">
                      <Button
                        onClick={() => selectLayer("canvas")}
                        size="xs"
                        variant="ghost"
                      >
                        Close
                      </Button>
                      <Button
                        onClick={() =>
                          selectLayer("dialog", { moveFocus: true })
                        }
                        size="xs"
                        variant="primary"
                      >
                        Publish
                      </Button>
                    </div>
                  </SurfaceProvider>
                </motion.aside>
              ) : null}
            </AnimatePresence>

            {/* LAYER 4: MODAL BACKDROP SCRIM + DIALOG */}
            <AnimatePresence>
              {isDialog ? (
                <motion.div
                  animate={{ opacity: 1, z: showTilt ? 56 : 0 }}
                  aria-hidden="true"
                  className="absolute inset-0 z-40 rounded-xl bg-foreground/10 supports-backdrop-filter:backdrop-blur-[3px] dark:bg-black/35"
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  onClick={() => dismissDialog("drawer")}
                  transition={instantFade}
                />
              ) : null}
            </AnimatePresence>

            <AnimatePresence>
              {isDialog ? (
                <motion.div
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    z: showTilt ? 82 : 0,
                  }}
                  className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center p-4"
                  exit={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.96,
                    y: reducedMotion ? 0 : 4,
                  }}
                  initial={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.96,
                    y: reducedMotion ? 0 : 4,
                  }}
                  transition={layoutTransition}
                >
                  <div
                    aria-labelledby="attention-dialog-title"
                    aria-modal="true"
                    className={cn(
                      "pointer-events-auto relative w-full max-w-[18.5rem] rounded-xl p-4 text-foreground outline-none",
                      surfaceClasses(
                        1 + SURFACE_OFFSET.dialog,
                        SURFACE_SHADOW_LEVEL.dialog,
                      ),
                    )}
                    onKeyDown={handleDialogKeyDown}
                    ref={dialogRef}
                    role="dialog"
                    tabIndex={-1}
                  >
                    <SurfaceProvider value={1 + SURFACE_OFFSET.dialog}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              Modal · +4
                            </span>
                            {showTilt ? (
                              <span className="rounded-xs bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">
                                scrim + surface-5
                              </span>
                            ) : null}
                          </div>
                          <h4
                            className="mt-1 font-display text-lg text-foreground"
                            id="attention-dialog-title"
                          >
                            Publish surface tokens?
                          </h4>
                        </div>
                        <Button
                          aria-label="Dismiss dialog"
                          onClick={() => dismissDialog("drawer")}
                          size="icon-xs"
                          variant="ghost"
                        >
                          <XMarkIcon />
                        </Button>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        Applies elevation and focus rules for{" "}
                        <span className="font-medium text-foreground">
                          {selectedItem.title}
                        </span>
                        . Everything behind the scrim stays inert until you
                        decide.
                      </p>

                      <div className="mt-4 flex items-center justify-end gap-2">
                        <Button
                          onClick={() => dismissDialog("drawer")}
                          size="xs"
                          variant="ghost"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            setPlaying(false)
                            setNestedMenuOpen(false)
                            setLayer("canvas")
                            setPublished(true)
                          }}
                          size="xs"
                          variant="primary"
                        >
                          Confirm publish
                        </Button>
                      </div>
                    </SurfaceProvider>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
      </SurfaceProvider>

      <PlaygroundRow label="layer">
        <PlaygroundOptions
          label="Attention layer"
          onValueChange={(next) =>
            selectLayer(next, { moveFocus: next === "dialog" })
          }
          options={LAYER_OPTIONS}
          value={layer}
        />
      </PlaygroundRow>

      <PlaygroundRow className="flex-wrap justify-between gap-y-2">
        <div className="flex items-center gap-1.5">
          <Button
            aria-pressed={playing}
            className="min-w-[6.25rem]"
            onClick={() => setPlaying((prev) => !prev)}
            size="xs"
            variant={playing ? "default" : "ghost"}
          >
            {playing ? (
              <PauseIcon data-icon="inline-start" />
            ) : (
              <PlayIcon data-icon="inline-start" />
            )}
            {playing ? "Pause tour" : "Play tour"}
          </Button>
          {!reducedMotion ? (
            <Button
              aria-pressed={depthView}
              onClick={() => setDepthView((prev) => !prev)}
              size="xs"
              variant={depthView ? "default" : "ghost"}
            >
              <CubeTransparentIcon data-icon="inline-start" />
              3D depth
            </Button>
          ) : (
            <span className="px-1 text-xs text-muted-foreground">
              Reduced motion active
            </span>
          )}
        </div>
        <span className="pr-1 font-mono text-xs whitespace-nowrap text-muted-foreground">
          {layer === "canvas" ? "Step 1 of 4" : "Esc to step back"}
        </span>
      </PlaygroundRow>

      <LayerTelemetryBar layer={activeLayer} />
    </PlaygroundFigure>
  )
}
