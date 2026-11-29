// @prometheus 0.2.0
"use client"

import * as React from "react"
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/16/solid"
import { cva, type VariantProps } from "class-variance-authority"
import { motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Elevated, useElevatedLevel } from "@/lib/elevated"
import {
  OVERLAY_CORNERS,
  cornersCssRadius,
  useCornerRef,
  type CornerSize,
  type SmoothCornerOptions,
} from "@/lib/smooth-corners"
import { spring } from "@/lib/springs"
import { SURFACE_BG } from "@/lib/surface-classes"
import { SurfaceProvider } from "@/lib/surface-context"
import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------
// Core Card primitives
// ---------------------------------------------------------------------------

const cardVariants = cva(
  "group/card relative flex min-w-0 flex-col text-card-foreground outline-none transition-[background-color,box-shadow,border-color,transform] duration-(--duration-fast) ease-(--ease-standard)",
  {
    variants: {
      variant: {
        elevated: "",
        outlined: "border border-border bg-transparent",
        subtle: "bg-muted/60",
      },
      size: {
        sm: "",
        default: "",
        lg: "",
      },
      interactive: {
        true: "cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-hover-light before:opacity-0 before:transition-opacity before:duration-(--duration-fast) before:ease-(--ease-standard) hover:before:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50",
        false: "",
      },
    },
    defaultVariants: {
      variant: "elevated",
      size: "default",
      interactive: false,
    },
  },
)

export interface CardProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof cardVariants> {
  /** Surface steps lifted above the current substrate when `variant="elevated"`. */
  offset?: number
  /** Fixed shadow weight so cards keep a steady shadow even inside dialogs. */
  shadowLevel?: number
  /** Lisse smooth-corner preset or config. Defaults to panel (`xl`). */
  corners?: SmoothCornerOptions | CornerSize
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "elevated",
      size = "default",
      interactive = false,
      offset = 2,
      shadowLevel = 2,
      corners = OVERLAY_CORNERS.panel,
      className,
      style,
      children,
      ...props
    },
    forwardedRef,
  ) => {
    const cornerRef = useCornerRef<HTMLDivElement>(corners, forwardedRef)

    if (variant === "elevated") {
      return (
        <Elevated
          className={cn(
            cardVariants({ variant, size, interactive }),
            className,
          )}
          corners={corners}
          data-interactive={interactive || undefined}
          data-size={size}
          data-slot="card"
          data-variant={variant}
          offset={offset}
          ref={forwardedRef}
          shadowLevel={shadowLevel}
          style={style}
          {...props}
        >
          {children}
        </Elevated>
      )
    }

    return (
      <div
        className={cn(cardVariants({ variant, size, interactive }), className)}
        data-interactive={interactive || undefined}
        data-size={size}
        data-slot="card"
        data-variant={variant}
        ref={cornerRef}
        style={{ borderRadius: cornersCssRadius(corners), ...style }}
        {...props}
      >
        {children}
      </div>
    )
  },
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    className={cn(
      "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1 px-5 pt-5 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-action]:gap-x-3",
      "group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pt-4",
      "group-data-[size=lg]/card:px-6 group-data-[size=lg]/card:pt-6",
      "last:pb-5 group-data-[size=sm]/card:last:pb-4 group-data-[size=lg]/card:last:pb-6",
      className,
    )}
    data-slot="card-header"
    ref={ref}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

export interface CardTitleProps extends React.ComponentPropsWithoutRef<"h3"> {
  as?: "h2" | "h3" | "h4" | "p"
}

const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ as: Comp = "h3", className, ...props }, ref) => (
    <Comp
      className={cn(
        "text-base font-medium text-balance text-foreground",
        "group-data-[size=sm]/card:text-sm",
        "group-data-[size=lg]/card:text-lg",
        className,
      )}
      data-slot="card-title"
      ref={ref as React.Ref<HTMLHeadingElement & HTMLParagraphElement>}
      {...props}
    />
  ),
)
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<"p">
>(({ className, ...props }, ref) => (
  <p
    className={cn(
      "text-sm text-pretty text-muted-foreground",
      "group-data-[size=sm]/card:text-xs",
      className,
    )}
    data-slot="card-description"
    ref={ref}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardAction = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    className={cn(
      "col-start-2 row-span-2 row-start-1 flex items-center gap-1.5 self-start justify-self-end text-xs text-muted-foreground",
      className,
    )}
    data-slot="card-action"
    ref={ref}
    {...props}
  />
))
CardAction.displayName = "CardAction"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    className={cn(
      "px-5 py-3 text-sm text-foreground/85 first:pt-5 last:pb-5",
      "group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:py-2.5 group-data-[size=sm]/card:first:pt-4 group-data-[size=sm]/card:last:pb-4",
      "group-data-[size=lg]/card:px-6 group-data-[size=lg]/card:py-4 group-data-[size=lg]/card:first:pt-6 group-data-[size=lg]/card:last:pb-6",
      className,
    )}
    data-slot="card-content"
    ref={ref}
    {...props}
  />
))
CardContent.displayName = "CardContent"

export interface CardFooterProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Adds a subtle top hairline rule above the footer. */
  bordered?: boolean
}

const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ bordered = false, className, ...props }, ref) => (
    <div
      className={cn(
        "mt-auto flex items-center justify-between gap-3 px-5 pb-5 pt-2 text-xs text-muted-foreground",
        "group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pb-4",
        "group-data-[size=lg]/card:px-6 group-data-[size=lg]/card:pb-6",
        bordered && "mt-3 border-t border-border/60 pt-3.5",
        className,
      )}
      data-slot="card-footer"
      ref={ref}
      {...props}
    />
  ),
)
CardFooter.displayName = "CardFooter"

export interface CardMediaProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Inset padding around media instead of full-bleed edge-to-edge. */
  inset?: boolean
  aspect?: "auto" | "video" | "wide" | "square"
}

const MEDIA_ASPECT = {
  auto: "",
  video: "aspect-video",
  wide: "aspect-[21/9]",
  square: "aspect-square",
} as const

const CardMedia = React.forwardRef<HTMLDivElement, CardMediaProps>(
  ({ inset = false, aspect = "auto", className, children, ...props }, ref) => (
    <div
      className={cn(
        "relative overflow-hidden",
        inset
          ? "px-5 pt-5 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pt-4 group-data-[size=lg]/card:px-6 group-data-[size=lg]/card:pt-6"
          : "first:rounded-t-[inherit] last:rounded-b-[inherit]",
        className,
      )}
      data-slot="card-media"
      ref={ref}
      {...props}
    >
      <div
        className={cn(
          "relative size-full overflow-hidden bg-muted",
          inset && "rounded-lg",
          MEDIA_ASPECT[aspect],
        )}
      >
        {children}
      </div>
    </div>
  ),
)
CardMedia.displayName = "CardMedia"

const CardDivider = React.forwardRef<
  HTMLHRElement,
  React.ComponentPropsWithoutRef<"hr">
>(({ className, ...props }, ref) => (
  <hr
    className={cn("my-0 h-px w-full border-0 bg-border/60", className)}
    data-slot="card-divider"
    ref={ref}
    {...props}
  />
))
CardDivider.displayName = "CardDivider"

// ---------------------------------------------------------------------------
// CardStack — macOS history deck
// ---------------------------------------------------------------------------

export type CardStackDirection = "up" | "down"
export type CardStackControlsPlacement = "none" | "top" | "bottom"

interface CardStackContextValue {
  count: number
  activeIndex: number
  expanded: boolean
  loop: boolean
  select: (index: number) => void
  next: () => void
  previous: () => void
  toggleExpanded: () => void
  setExpanded: (expanded: boolean) => void
}

const CardStackContext = React.createContext<CardStackContextValue | null>(null)

export function useCardStack() {
  const ctx = React.useContext(CardStackContext)
  if (!ctx) {
    throw new Error("useCardStack must be used within <CardStack>")
  }
  return ctx
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

export interface CardStackItemProps
  extends React.ComponentPropsWithoutRef<"div"> {
  children?: React.ReactNode
}

/** Optional wrapper for custom cards inside `CardStack`. Direct `<Card>` children also work. */
const CardStackItem = React.forwardRef<HTMLDivElement, CardStackItemProps>(
  ({ className, ...props }, ref) => (
    <div
      className={cn("min-w-0", className)}
      data-slot="card-stack-item"
      ref={ref}
      {...props}
    />
  ),
)
CardStackItem.displayName = "CardStackItem"

export interface CardStackControlsProps
  extends React.ComponentPropsWithoutRef<"div"> {
  /** Override active index when rendered outside `<CardStack>`. */
  activeIndex?: number
  /** Override total count when rendered outside `<CardStack>`. */
  count?: number
  /** Override expanded state when rendered outside `<CardStack>`. */
  expanded?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onToggleExpanded?: () => void
  /** Hide the `1 / N` index counter. */
  hideCount?: boolean
  /** Labels for expand/collapse button. */
  expandLabel?: string
  collapseLabel?: string
}

function CardStackControls({
  activeIndex: activeIndexProp,
  count: countProp,
  expanded: expandedProp,
  onPrevious: onPreviousProp,
  onNext: onNextProp,
  onToggleExpanded: onToggleExpandedProp,
  hideCount = false,
  expandLabel = "Expand",
  collapseLabel = "Stack",
  className,
  ...props
}: CardStackControlsProps) {
  const ctx = React.useContext(CardStackContext)
  const count = countProp ?? ctx?.count ?? 0
  const activeIndex = activeIndexProp ?? ctx?.activeIndex ?? 0
  const expanded = expandedProp ?? ctx?.expanded ?? false
  const loop = ctx?.loop ?? true
  const onPrevious = onPreviousProp ?? ctx?.previous
  const onNext = onNextProp ?? ctx?.next
  const onToggleExpanded = onToggleExpandedProp ?? ctx?.toggleExpanded

  const disablePrev = count <= 1 || (!loop && activeIndex <= 0)
  const disableNext = count <= 1 || (!loop && activeIndex >= count - 1)

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 text-xs text-muted-foreground",
        className,
      )}
      data-slot="card-stack-controls"
      {...props}
    >
      <div className="flex items-center gap-1.5">
        <Button
          aria-label="Previous card"
          disabled={disablePrev}
          onClick={onPrevious}
          size="icon-sm"
          type="button"
          variant="outlined"
        >
          <ChevronUpIcon />
        </Button>
        <Button
          aria-label="Next card"
          disabled={disableNext}
          onClick={onNext}
          size="icon-sm"
          type="button"
          variant="outlined"
        >
          <ChevronDownIcon />
        </Button>
        {!hideCount && count > 0 ? (
          <span
            aria-live="polite"
            className="pl-1 font-mono text-xs tabular-nums text-muted-foreground"
            data-slot="card-stack-count"
          >
            {activeIndex + 1} / {count}
          </span>
        ) : null}
      </div>
      <Button
        aria-expanded={expanded}
        disabled={count <= 1}
        onClick={onToggleExpanded}
        size="sm"
        type="button"
        variant="outlined"
      >
        {expanded ? (
          <>
            <ArrowsPointingInIcon data-icon="inline-start" />
            {collapseLabel}
          </>
        ) : (
          <>
            <ArrowsPointingOutIcon data-icon="inline-start" />
            {expandLabel}
          </>
        )}
      </Button>
    </div>
  )
}

export interface CardStackProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  children: React.ReactNode
  /** Number of cards visible in the collapsed deck (front card + peeking cards). */
  visibleCount?: number
  /** Vertical peek distance in pixels per depth step. */
  offset?: number
  /** Scale reduction per depth step (e.g. `0.05` -> 1, 0.95, 0.90, 0.85). */
  scaleStep?: number
  /** Surface scrim & content fade per depth step (`0` to `0.45`). */
  fadeStep?: number
  /** Direction receding cards peek from behind the frontmost card. */
  direction?: CardStackDirection
  /** Vertical gap in pixels between cards when expanded. */
  expandGap?: number
  /** Controlled expanded (fanned-out) state. */
  expanded?: boolean
  /** Initial uncontrolled expanded state. */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Controlled frontmost card index (`0` = newest / first child). */
  activeIndex?: number
  /** Initial uncontrolled frontmost card index. */
  defaultActiveIndex?: number
  onActiveIndexChange?: (index: number) => void
  /** Wrap cycling from last card back to first. */
  loop?: boolean
  /** Allow clicking peeking cards to pull them forward and subtle hover fan. */
  interactive?: boolean
  /** When expanded, clicking a card selects it as front and collapses the deck. */
  collapseOnSelect?: boolean
  /** Optional built-in cycling and expand/collapse controls. */
  controls?: CardStackControlsPlacement
  /** Accessible name for the stack region. */
  label?: string
}

const CardStack = React.forwardRef<HTMLDivElement, CardStackProps>(
  (
    {
      children,
      visibleCount = 4,
      offset = 12,
      scaleStep = 0.05,
      fadeStep = 0.2,
      direction = "up",
      expandGap = 12,
      expanded: expandedProp,
      defaultExpanded = false,
      onExpandedChange,
      activeIndex: activeIndexProp,
      defaultActiveIndex = 0,
      onActiveIndexChange,
      loop = true,
      interactive = true,
      collapseOnSelect = false,
      controls = "none",
      label = "Card stack",
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const items = React.Children.toArray(children).filter(Boolean)
    const count = items.length
    const reduceMotion = useReducedMotion() ?? false

    const [uncontrolledExpanded, setUncontrolledExpanded] =
      React.useState(defaultExpanded)
    const expanded = expandedProp ?? uncontrolledExpanded

    const [uncontrolledIndex, setUncontrolledIndex] = React.useState(() =>
      count > 0 ? Math.max(0, Math.min(defaultActiveIndex, count - 1)) : 0,
    )
    const rawActiveIndex = activeIndexProp ?? uncontrolledIndex
    const activeIndex =
      count > 0 ? ((rawActiveIndex % count) + count) % count : 0

    const [isHovered, setIsHovered] = React.useState(false)
    const [heights, setHeights] = React.useState<number[]>([])
    const measured = heights.length > 0 && heights.some((h) => h > 0)

    const slotNodesRef = React.useRef<Array<HTMLDivElement | null>>([])
    const slotCallbacksRef = React.useRef(
      new Map<number, (node: HTMLDivElement | null) => void>(),
    )
    const observerRef = React.useRef<ResizeObserver | null>(null)

    const setExpanded = React.useCallback(
      (next: boolean) => {
        if (expandedProp === undefined) setUncontrolledExpanded(next)
        onExpandedChange?.(next)
      },
      [expandedProp, onExpandedChange],
    )

    const toggleExpanded = React.useCallback(() => {
      setExpanded(!expanded)
    }, [expanded, setExpanded])

    const select = React.useCallback(
      (index: number) => {
        if (count === 0) return
        const normalized = loop
          ? ((index % count) + count) % count
          : Math.max(0, Math.min(index, count - 1))
        if (activeIndexProp === undefined) setUncontrolledIndex(normalized)
        onActiveIndexChange?.(normalized)
      },
      [activeIndexProp, count, loop, onActiveIndexChange],
    )

    const next = React.useCallback(() => {
      if (count <= 1) return
      if (!loop && activeIndex >= count - 1) return
      select(activeIndex + 1)
    }, [activeIndex, count, loop, select])

    const previous = React.useCallback(() => {
      if (count <= 1) return
      if (!loop && activeIndex <= 0) return
      select(activeIndex - 1)
    }, [activeIndex, count, loop, select])

    const measureHeights = React.useCallback(() => {
      if (count === 0) return
      const nextHeights: number[] = []
      let anyValid = false
      for (let i = 0; i < count; i++) {
        const node = slotNodesRef.current[i]
        const h = node ? Math.ceil(node.offsetHeight) : 0
        if (h > 0) anyValid = true
        nextHeights[i] = h
      }
      if (!anyValid) return
      setHeights((prev) => {
        if (
          prev.length === nextHeights.length &&
          prev.every((v, idx) => v === nextHeights[idx])
        ) {
          return prev
        }
        return nextHeights
      })
    }, [count])

    const measureRef = React.useRef(measureHeights)
    useIsoLayoutEffect(() => {
      measureRef.current = measureHeights
    })

    const getSlotRef = React.useCallback((index: number) => {
      let cb = slotCallbacksRef.current.get(index)
      if (!cb) {
        cb = (node: HTMLDivElement | null) => {
          const prev = slotNodesRef.current[index]
          if (prev === node) return
          if (
            observerRef.current === null &&
            typeof ResizeObserver !== "undefined"
          ) {
            observerRef.current = new ResizeObserver(() => measureRef.current())
          }
          if (prev) {
            observerRef.current?.unobserve(prev)
          }
          slotNodesRef.current[index] = node
          if (node) {
            observerRef.current?.observe(node)
          }
        }
        slotCallbacksRef.current.set(index, cb)
      }
      return cb
    }, [])

    React.useEffect(
      () => () => {
        observerRef.current?.disconnect()
        observerRef.current = null
      },
      [],
    )

    useIsoLayoutEffect(() => {
      slotNodesRef.current.length = count
      measureHeights()
    }, [count, measureHeights])

    const shownCount = Math.min(count, Math.max(1, visibleCount))
    const peekSpace = Math.max(0, (shownCount - 1) * offset)
    const frontHeight = heights[activeIndex] || heights[0] || 0

    // Compute stacked-to-expanded Y positions in current deck order (depth 0 at top)
    // so fanning out never causes cards to cross trajectories.
    const expandedOffsets = React.useMemo(() => {
      const map = new Map<number, number>()
      let cursor = 0
      for (let depth = 0; depth < count; depth++) {
        const itemIndex = (activeIndex + depth) % count
        map.set(itemIndex, cursor)
        const h = heights[itemIndex] || frontHeight
        cursor += h + expandGap
      }
      return {
        map,
        totalHeight: count > 0 ? Math.max(0, cursor - expandGap) : 0,
      }
    }, [activeIndex, count, expandGap, frontHeight, heights])

    const deckHeight = expanded
      ? expandedOffsets.totalHeight
      : frontHeight + peekSpace

    const deckTransition = reduceMotion
      ? { duration: 0 }
      : { ...spring.slow, opacity: { duration: 0.16 } }

    const hoverStepBonus =
      interactive && !expanded && isHovered && !reduceMotion ? 2.5 : 0

    const contextValue = React.useMemo<CardStackContextValue>(
      () => ({
        count,
        activeIndex,
        expanded,
        loop,
        select,
        next,
        previous,
        toggleExpanded,
        setExpanded,
      }),
      [
        activeIndex,
        count,
        expanded,
        loop,
        next,
        previous,
        select,
        setExpanded,
        toggleExpanded,
      ],
    )

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented || !interactive || count <= 1) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault()
        next()
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault()
        previous()
      }
    }

    // Read elevated surface level so the receding scrim tints seamlessly toward the substrate.
    const substrateLevel = useElevatedLevel(0)

    return (
      <CardStackContext.Provider value={contextValue}>
        <div
          aria-label={label}
          aria-roledescription="card stack"
          className={cn("flex min-w-0 flex-col gap-3", className)}
          data-direction={direction}
          data-expanded={expanded || undefined}
          data-slot="card-stack"
          onKeyDown={handleKeyDown}
          ref={ref}
          role="region"
          {...props}
        >
          {controls === "top" ? <CardStackControls /> : null}

          <motion.div
            animate={{ height: measured ? deckHeight : "auto" }}
            className="relative w-full min-w-0"
            data-slot="card-stack-deck"
            initial={false}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              paddingTop: !measured && !expanded && direction === "up" ? peekSpace : 0,
              paddingBottom:
                !measured && !expanded && direction === "down" ? peekSpace : 0,
            }}
            transition={deckTransition}
          >
            {items.map((child, index) => {
              const depth = count > 0 ? (index - activeIndex + count) % count : 0
              const isFront = depth === 0
              const isVisibleInDeck = depth < shownCount
              const clampedDepth = Math.min(depth, shownCount - 1)
              const isPeekingClickable =
                interactive && !expanded && !isFront && isVisibleInDeck

              const collapsedBaseY = direction === "up" ? peekSpace : 0
              const collapsedShift =
                clampedDepth * (offset + hoverStepBonus) *
                (direction === "up" ? -1 : 1)
              const targetY = expanded
                ? (expandedOffsets.map.get(index) ?? 0)
                : collapsedBaseY + collapsedShift

              const targetScale = expanded
                ? 1
                : Math.max(0.72, 1 - clampedDepth * scaleStep)

              const targetOpacity = expanded
                ? 1
                : isVisibleInDeck
                  ? 1
                  : 0

              const scrimOpacity = expanded
                ? 0
                : Math.min(0.82, clampedDepth * fadeStep)

              const key = React.isValidElement(child) && child.key != null
                ? child.key
                : index

              const shouldUseRelativeFlow = !measured && isFront && !expanded
              const itemHeight = heights[index] ?? 0
              const clipCollapsedBackground =
                measured &&
                !expanded &&
                !isFront &&
                frontHeight > 0 &&
                itemHeight > frontHeight

              return (
                <motion.div
                  animate={{
                    y: measured ? targetY : collapsedShift,
                    scale: targetScale,
                    opacity: targetOpacity,
                  }}
                  aria-hidden={!expanded && !isVisibleInDeck ? true : undefined}
                  aria-label={
                    isPeekingClickable
                      ? `Bring card ${index + 1} of ${count} to front`
                      : undefined
                  }
                  className={cn(
                    // `isolate` keeps each card's Lisse shadow sibling inside its own z-index layer.
                    "isolate w-full rounded-[14px] outline-none",
                    shouldUseRelativeFlow
                      ? "relative"
                      : "absolute inset-x-0 top-0",
                    isPeekingClickable &&
                      "cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/50",
                    !expanded && !isVisibleInDeck && "pointer-events-none",
                  )}
                  data-depth={depth}
                  data-front={isFront || undefined}
                  data-slot="card-stack-layer"
                  initial={false}
                  key={key}
                  onClick={() => {
                    if (isPeekingClickable) {
                      select(index)
                    } else if (expanded && collapseOnSelect) {
                      select(index)
                      setExpanded(false)
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      isPeekingClickable &&
                      (event.key === "Enter" || event.key === " ")
                    ) {
                      event.preventDefault()
                      select(index)
                    }
                  }}
                  role={isPeekingClickable ? "button" : undefined}
                  style={{
                    zIndex: count - depth,
                    transformOrigin:
                      direction === "up" ? "top center" : "bottom center",
                  }}
                  tabIndex={isPeekingClickable ? 0 : undefined}
                  transition={deckTransition}
                >
                  <div
                    className={cn(
                      "relative",
                      clipCollapsedBackground &&
                        "overflow-hidden rounded-[14px]",
                    )}
                    ref={getSlotRef(index)}
                    style={{
                      maxHeight: clipCollapsedBackground
                        ? frontHeight
                        : undefined,
                    }}
                  >
                    <div
                      className={cn(
                        !expanded && !isFront && "pointer-events-none select-none",
                      )}
                    >
                      {child}
                    </div>
                    {/* Opaque substrate scrim fades receding cards without letting deeper cards bleed through. */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-px z-10 rounded-[13px] motion-safe:transition-opacity motion-safe:duration-(--duration-standard) motion-safe:ease-(--ease-standard)",
                        SURFACE_BG[substrateLevel],
                      )}
                      style={{ opacity: scrimOpacity }}
                    />
                  </div>
                </motion.div>
              )
            })}
          </motion.div>

          {controls === "bottom" ? <CardStackControls /> : null}
        </div>
      </CardStackContext.Provider>
    )
  },
)
CardStack.displayName = "CardStack"

// ---------------------------------------------------------------------------
// Complementary Card layout blocks
// ---------------------------------------------------------------------------

const GRID_COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 @md/card-grid:grid-cols-2",
  3: "grid-cols-1 @md/card-grid:grid-cols-2 @2xl/card-grid:grid-cols-3",
  4: "grid-cols-1 @sm/card-grid:grid-cols-2 @2xl/card-grid:grid-cols-4",
} as const

const LAYOUT_GAP = {
  sm: "gap-2.5",
  default: "gap-3.5",
  lg: "gap-5",
} as const

export interface CardGridProps extends React.ComponentPropsWithoutRef<"div"> {
  columns?: keyof typeof GRID_COLUMNS
  gap?: keyof typeof LAYOUT_GAP
}

const CardGrid = React.forwardRef<HTMLDivElement, CardGridProps>(
  ({ columns = 3, gap = "default", className, children, ...props }, ref) => (
    <div
      className={cn("@container/card-grid min-w-0", className)}
      data-slot="card-grid"
      ref={ref}
      {...props}
    >
      <div className={cn("grid", GRID_COLUMNS[columns], LAYOUT_GAP[gap])}>
        {children}
      </div>
    </div>
  ),
)
CardGrid.displayName = "CardGrid"

const BENTO_COLUMNS = {
  2: "grid-cols-1 @lg/card-bento:grid-cols-2",
  3: "grid-cols-1 @md/card-bento:grid-cols-2 @2xl/card-bento:grid-cols-3",
  4: "grid-cols-1 @md/card-bento:grid-cols-2 @3xl/card-bento:grid-cols-4",
} as const

export interface CardBentoProps extends React.ComponentPropsWithoutRef<"div"> {
  columns?: keyof typeof BENTO_COLUMNS
  gap?: keyof typeof LAYOUT_GAP
}

const CardBento = React.forwardRef<HTMLDivElement, CardBentoProps>(
  ({ columns = 3, gap = "default", className, children, ...props }, ref) => (
    <div
      className={cn("@container/card-bento min-w-0", className)}
      data-slot="card-bento"
      ref={ref}
      {...props}
    >
      <div
        className={cn(
          "grid auto-rows-[minmax(8.5rem,auto)]",
          BENTO_COLUMNS[columns],
          LAYOUT_GAP[gap],
        )}
      >
        {children}
      </div>
    </div>
  ),
)
CardBento.displayName = "CardBento"

const BENTO_COL_SPAN = {
  1: "",
  2: "@md/card-bento:col-span-2",
  3: "@2xl/card-bento:col-span-3",
  full: "col-span-full",
} as const

const BENTO_ROW_SPAN = {
  1: "",
  2: "@md/card-bento:row-span-2",
} as const

export interface CardBentoItemProps
  extends React.ComponentPropsWithoutRef<"div"> {
  colSpan?: keyof typeof BENTO_COL_SPAN
  rowSpan?: keyof typeof BENTO_ROW_SPAN
}

const CardBentoItem = React.forwardRef<HTMLDivElement, CardBentoItemProps>(
  ({ colSpan = 1, rowSpan = 1, className, ...props }, ref) => (
    <div
      className={cn(
        "flex min-w-0 flex-col [&>*]:flex-1",
        BENTO_COL_SPAN[colSpan],
        BENTO_ROW_SPAN[rowSpan],
        className,
      )}
      data-slot="card-bento-item"
      ref={ref}
      {...props}
    />
  ),
)
CardBentoItem.displayName = "CardBentoItem"

const SPLIT_RATIO = {
  "1/3": "@lg/card-split:grid-cols-[1fr_2fr]",
  "2/5": "@lg/card-split:grid-cols-[2fr_3fr]",
  "1/2": "@lg/card-split:grid-cols-2",
} as const

const SPLIT_RATIO_END = {
  "1/3": "@lg/card-split:grid-cols-[2fr_1fr]",
  "2/5": "@lg/card-split:grid-cols-[3fr_2fr]",
  "1/2": "@lg/card-split:grid-cols-2",
} as const

export interface CardSplitProps extends Omit<CardProps, "children"> {
  /** Media or visual pane rendered beside the body pane. */
  media: React.ReactNode
  /** Side where the media pane sits once the container is wide enough. */
  mediaPosition?: "start" | "end"
  /** Width share of the media pane on wide containers. */
  ratio?: keyof typeof SPLIT_RATIO
  children: React.ReactNode
}

const CardSplit = React.forwardRef<HTMLDivElement, CardSplitProps>(
  (
    {
      media,
      mediaPosition = "start",
      ratio = "2/5",
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <Card
      className={cn("@container/card-split overflow-hidden", className)}
      data-media-position={mediaPosition}
      ref={ref}
      {...props}
    >
      <div
        className={cn(
          "grid min-w-0 flex-1 grid-cols-1",
          mediaPosition === "end"
            ? SPLIT_RATIO_END[ratio]
            : SPLIT_RATIO[ratio],
        )}
      >
        <div
          className={cn(
            "relative min-h-40 overflow-hidden bg-muted",
            mediaPosition === "end"
              ? "order-first border-b border-border/60 @lg/card-split:order-last @lg/card-split:border-b-0 @lg/card-split:border-l"
              : "border-b border-border/60 @lg/card-split:border-r @lg/card-split:border-b-0",
          )}
          data-slot="card-split-media"
        >
          {media}
        </div>
        <div
          className="flex min-w-0 flex-col justify-between"
          data-slot="card-split-body"
        >
          {children}
        </div>
      </div>
    </Card>
  ),
)
CardSplit.displayName = "CardSplit"

export interface CardMetricProps extends Omit<CardProps, "children"> {
  label: React.ReactNode
  value: React.ReactNode
  /** Optional trend badge or delta slot rendered beside the label. */
  delta?: React.ReactNode
  /** Optional muted caption below the value. */
  detail?: React.ReactNode
  /** Optional leading icon rendered in a subtle surface pill. */
  icon?: React.ReactNode
}

const CardMetric = React.forwardRef<HTMLDivElement, CardMetricProps>(
  ({ label, value, delta, detail, icon, size = "sm", className, ...props }, ref) => (
    <Card
      className={cn("justify-between", className)}
      data-slot="card-metric"
      ref={ref}
      size={size}
      {...props}
    >
      <CardHeader className="items-center">
        <div className="flex items-center gap-2">
          {icon ? (
            <span
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
              data-slot="card-metric-icon"
            >
              {icon}
            </span>
          ) : null}
          <span className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
        </div>
        {delta ? <CardAction>{delta}</CardAction> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-1 pt-1">
        <p className="text-2xl font-medium tabular-nums tracking-[-0.025em] text-foreground">
          {value}
        </p>
        {detail ? (
          <p className="text-xs text-pretty text-muted-foreground">{detail}</p>
        ) : null}
      </CardContent>
    </Card>
  ),
)
CardMetric.displayName = "CardMetric"

// Re-export SurfaceProvider helper context for advanced custom card stages.
export {
  Card,
  CardAction,
  CardBento,
  CardBentoItem,
  CardContent,
  CardDescription,
  CardDivider,
  CardFooter,
  CardGrid,
  CardHeader,
  CardMedia,
  CardMetric,
  CardSplit,
  CardStack,
  CardStackControls,
  CardStackItem,
  CardTitle,
  SurfaceProvider,
  cardVariants,
}
