// @prometheus 0.2.0
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type DragHandleOrientation = "vertical" | "horizontal"

export type DragHandleRestVisibility = "hover" | "centered"

export type UseDragHandleOptions<T extends HTMLElement = HTMLElement> = {
  /** Axis the edge runs along: `"vertical"` tracks Y, `"horizontal"` tracks X. */
  orientation: DragHandleOrientation
  /** Safe distance from each end of the handle track to the grip's outer edge, in px. */
  inset?: number
  /** Length of the grip pill along the tracking axis, in px. Used for clamping. */
  gripLength?: number
  /** True while the user is actively dragging the handle. */
  dragging?: boolean
  /**
   * `"hover"` fades the grip in at the pointer on hover and out on leave (centered on coarse pointers and focus).
   * `"centered"` keeps a quiet centered grip at rest that glides to follow the pointer on hover/drag.
   */
  restVisibility?: DragHandleRestVisibility
  disabled?: boolean
  ref?: React.Ref<T>
}

const COARSE_QUERY = "(pointer: coarse)"
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (!ref) return
  if (typeof ref === "function") {
    ref(value)
  } else {
    ;(ref as React.MutableRefObject<T | null>).current = value
  }
}

function useMediaQueryMatch(query: string) {
  const [matches, setMatches] = React.useState(false)

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [query])

  return matches
}

/**
 * Tracks a fine pointer along a vertical or horizontal drag handle, smoothly
 * clamped inside the track bounds. Falls back to a fixed centered grip on
 * coarse/touch pointers and keyboard focus, and skips travel smoothing under
 * `prefers-reduced-motion`.
 */
export function useDragHandle<T extends HTMLElement = HTMLElement>({
  orientation,
  inset = 20,
  gripLength = 36,
  dragging = false,
  restVisibility = "hover",
  disabled = false,
  ref: forwardedRef,
}: UseDragHandleOptions<T>) {
  const trackRef = React.useRef<T | null>(null)
  const mediaCoarse = useMediaQueryMatch(COARSE_QUERY)
  const [touchInput, setTouchInput] = React.useState(false)
  const isCoarse = mediaCoarse || touchInput
  const reducedMotion = useMediaQueryMatch(REDUCED_MOTION_QUERY)

  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)

  const hoveredRef = React.useRef(false)
  const draggingRef = React.useRef(dragging)
  const reducedMotionRef = React.useRef(reducedMotion)
  const isCoarseRef = React.useRef(isCoarse)

  draggingRef.current = dragging
  reducedMotionRef.current = reducedMotion
  isCoarseRef.current = isCoarse

  const animRef = React.useRef<{
    current: number | null
    target: number | null
    returningToCenter: boolean
    raf: number
    lastTime: number
  }>({
    current: null,
    target: null,
    returningToCenter: false,
    raf: 0,
    lastTime: 0,
  })

  const applyPos = React.useCallback((px: number | null) => {
    const node = trackRef.current
    if (!node) return
    if (px === null) {
      node.style.removeProperty("--drag-handle-pos")
    } else {
      node.style.setProperty("--drag-handle-pos", `${px.toFixed(2)}px`)
    }
  }, [])

  const stopAnimation = React.useCallback(() => {
    if (animRef.current.raf) {
      cancelAnimationFrame(animRef.current.raf)
      animRef.current.raf = 0
    }
  }, [])

  const clampCoordinate = React.useCallback(
    (clientX: number, clientY: number) => {
      const node = trackRef.current
      if (!node) return null
      const rect = node.getBoundingClientRect()
      const trackLength = orientation === "vertical" ? rect.height : rect.width
      if (trackLength <= 0) return null
      const raw =
        orientation === "vertical" ? clientY - rect.top : clientX - rect.left
      const edgeMargin = Math.min(trackLength / 2, inset + gripLength / 2)
      return Math.min(Math.max(raw, edgeMargin), trackLength - edgeMargin)
    },
    [gripLength, inset, orientation],
  )

  const getTrackCenter = React.useCallback(() => {
    const node = trackRef.current
    if (!node) return null
    const rect = node.getBoundingClientRect()
    const trackLength = orientation === "vertical" ? rect.height : rect.width
    return trackLength > 0 ? trackLength / 2 : null
  }, [orientation])

  const stepAnimation = React.useCallback(
    function tick(now: number) {
      const anim = animRef.current
      anim.raf = 0
      if (anim.target === null) return

      if (reducedMotionRef.current || anim.current === null) {
        anim.current = anim.target
        if (anim.returningToCenter) {
          anim.current = null
          anim.target = null
          anim.returningToCenter = false
          applyPos(null)
        } else {
          applyPos(anim.current)
        }
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - anim.lastTime) / 1000))
      anim.lastTime = now
      const rate = draggingRef.current ? 42 : 24
      const alpha = 1 - Math.exp(-rate * dt)
      const next = anim.current + (anim.target - anim.current) * alpha

      if (Math.abs(anim.target - next) < 0.25) {
        anim.current = anim.target
        if (anim.returningToCenter) {
          anim.current = null
          anim.target = null
          anim.returningToCenter = false
          applyPos(null)
        } else {
          applyPos(anim.current)
        }
        return
      }

      anim.current = next
      applyPos(next)
      anim.raf = requestAnimationFrame(tick)
    },
    [applyPos],
  )

  const moveTo = React.useCallback(
    (target: number, immediate: boolean, returningToCenter = false) => {
      const anim = animRef.current
      anim.returningToCenter = returningToCenter

      if (immediate || reducedMotionRef.current) {
        stopAnimation()
        if (returningToCenter) {
          anim.current = null
          anim.target = null
          anim.returningToCenter = false
          applyPos(null)
        } else {
          anim.current = target
          anim.target = target
          applyPos(target)
        }
        return
      }

      if (anim.current === null) {
        const center = getTrackCenter()
        anim.current = center ?? target
      }
      anim.target = target

      if (!anim.raf) {
        anim.lastTime = performance.now()
        anim.raf = requestAnimationFrame(stepAnimation)
      }
    },
    [applyPos, getTrackCenter, stepAnimation, stopAnimation],
  )

  const returnToCenter = React.useCallback(() => {
    const center = getTrackCenter()
    if (center === null || reducedMotionRef.current) {
      stopAnimation()
      animRef.current.current = null
      animRef.current.target = null
      animRef.current.returningToCenter = false
      applyPos(null)
      return
    }
    moveTo(center, false, true)
  }, [applyPos, getTrackCenter, moveTo, stopAnimation])

  React.useEffect(() => {
    return () => stopAnimation()
  }, [stopAnimation])

  React.useEffect(() => {
    if (isCoarse || disabled) {
      stopAnimation()
      animRef.current.current = null
      animRef.current.target = null
      animRef.current.returningToCenter = false
      hoveredRef.current = false
      setHovered(false)
      applyPos(null)
    }
  }, [applyPos, disabled, isCoarse, stopAnimation])

  React.useEffect(() => {
    if (!dragging || isCoarse || disabled) return

    const onWindowPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const clamped = clampCoordinate(event.clientX, event.clientY)
      if (clamped === null) return
      moveTo(clamped, false)
    }

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    })
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove)
    }
  }, [clampCoordinate, disabled, dragging, isCoarse, moveTo])

  React.useEffect(() => {
    if (dragging) return
    if (!hoveredRef.current && !isCoarseRef.current && restVisibility === "centered") {
      returnToCenter()
    }
  }, [dragging, restVisibility, returnToCenter])

  const trackPointer = React.useCallback(
    (clientX: number, clientY: number, freshEntry: boolean) => {
      const clamped = clampCoordinate(clientX, clientY)
      if (clamped === null) return
      // For hover-revealed handles, land right under the cursor on entry rather than gliding from center.
      const snapImmediately =
        freshEntry && restVisibility === "hover" && !draggingRef.current
      moveTo(clamped, snapImmediately)
    },
    [clampCoordinate, moveTo, restVisibility],
  )

  const handlers = React.useMemo(
    () => ({
      onPointerEnter: (event: React.PointerEvent<T>) => {
        if (disabled) return
        if (event.pointerType === "touch") {
          setTouchInput(true)
          return
        }
        if (touchInput) {
          setTouchInput(false)
        }
        if (mediaCoarse) return
        const wasHovered = hoveredRef.current
        hoveredRef.current = true
        setHovered(true)
        trackPointer(event.clientX, event.clientY, !wasHovered)
      },
      onPointerMove: (event: React.PointerEvent<T>) => {
        if (disabled) return
        if (event.pointerType === "touch") {
          setTouchInput(true)
          return
        }
        if (touchInput) {
          setTouchInput(false)
        }
        if (mediaCoarse) return
        const wasHovered = hoveredRef.current
        if (!wasHovered && !draggingRef.current) {
          hoveredRef.current = true
          setHovered(true)
        }
        trackPointer(event.clientX, event.clientY, !wasHovered && !draggingRef.current)
      },
      onPointerLeave: (event: React.PointerEvent<T>) => {
        if (event.pointerType === "touch") return
        hoveredRef.current = false
        setHovered(false)
        if (!draggingRef.current && restVisibility === "centered") {
          returnToCenter()
        }
      },
      onFocus: (event: React.FocusEvent<T>) => {
        if (disabled) return
        if (event.currentTarget.matches(":focus-visible")) {
          setFocused(true)
          if (!hoveredRef.current && !draggingRef.current) {
            stopAnimation()
            animRef.current.current = null
            animRef.current.target = null
            animRef.current.returningToCenter = false
            applyPos(null)
          }
        }
      },
      onBlur: () => {
        setFocused(false)
      },
    }),
    [
      applyPos,
      disabled,
      mediaCoarse,
      restVisibility,
      returnToCenter,
      stopAnimation,
      touchInput,
      trackPointer,
    ],
  )

  const ref = React.useCallback(
    (node: T | null) => {
      trackRef.current = node
      assignRef(forwardedRef, node)
    },
    [forwardedRef],
  )

  const active = hovered || dragging || focused
  const visible =
    !disabled &&
    (isCoarse || active || restVisibility === "centered")

  const dataAttributes = {
    "data-orientation": orientation,
    "data-hovered": hovered ? "" : undefined,
    "data-dragging": dragging ? "" : undefined,
    "data-focused": focused ? "" : undefined,
    "data-coarse": isCoarse ? "" : undefined,
    "data-visible": visible ? "" : undefined,
    "data-active": active ? "" : undefined,
  } as const

  return {
    ref,
    trackRef,
    orientation,
    hovered,
    focused,
    dragging,
    isCoarse,
    reducedMotion,
    visible,
    active,
    restVisibility,
    handlers,
    dataAttributes,
  }
}

export type DragHandleState<T extends HTMLElement = HTMLElement> = ReturnType<
  typeof useDragHandle<T>
>

export type DragHandleGripProps = React.ComponentProps<"span"> & {
  handle: Pick<
    DragHandleState,
    | "orientation"
    | "visible"
    | "active"
    | "dragging"
    | "focused"
    | "isCoarse"
    | "restVisibility"
  >
  /** Optional emphasis state (e.g., when a resizable sidebar snaps to its learned width). */
  snapped?: boolean
}

/**
 * Pill indicator rendered inside a drag/resize handle. Positioned along the
 * track via `--drag-handle-pos` (clamped pointer offset or centered `50%`).
 */
export function DragHandleGrip({
  handle,
  snapped = false,
  className,
  style,
  ...props
}: DragHandleGripProps) {
  const {
    orientation,
    visible,
    active,
    dragging,
    focused,
    isCoarse,
    restVisibility,
  } = handle

  const positionStyle: React.CSSProperties =
    orientation === "vertical"
      ? { top: "var(--drag-handle-pos, 50%)", ...style }
      : { left: "var(--drag-handle-pos, 50%)", ...style }

  const sizeClass =
    orientation === "vertical"
      ? dragging
        ? "left-1/2 h-12 w-[5px] -translate-x-1/2 -translate-y-1/2"
        : active
          ? "left-1/2 h-10 w-[5px] -translate-x-1/2 -translate-y-1/2"
          : "left-1/2 h-9 w-1 -translate-x-1/2 -translate-y-1/2"
      : dragging
        ? "top-1/2 h-[5px] w-12 -translate-x-1/2 -translate-y-1/2"
        : active
          ? "top-1/2 h-[5px] w-10 -translate-x-1/2 -translate-y-1/2"
          : "top-1/2 h-1 w-9 -translate-x-1/2 -translate-y-1/2"

  const toneClass = snapped
    ? "bg-sidebar-primary"
    : dragging
      ? "bg-foreground/65"
      : focused
        ? "bg-foreground/60 ring-2 ring-ring/50 ring-offset-2 ring-offset-background"
        : active
          ? "bg-foreground/45"
          : isCoarse
            ? "bg-foreground/30"
            : "bg-foreground/22"

  return (
    <span
      aria-hidden="true"
      data-slot="drag-handle-grip"
      data-orientation={orientation}
      data-visible={visible ? "" : undefined}
      data-active={active ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      data-focused={focused ? "" : undefined}
      data-coarse={isCoarse ? "" : undefined}
      data-snapped={snapped ? "" : undefined}
      data-rest={restVisibility}
      style={positionStyle}
      className={cn(
        "pointer-events-none absolute z-10 block shrink-0 rounded-full",
        sizeClass,
        visible ? "opacity-100 scale-100" : "opacity-0 motion-safe:scale-75",
        toneClass,
        "motion-safe:transition-[opacity,width,height,background-color,scale,box-shadow] motion-safe:duration-(--duration-fast) motion-safe:ease-(--ease-standard)",
        "motion-reduce:transition-[opacity,background-color] motion-reduce:duration-(--duration-instant)",
        className,
      )}
      {...props}
    />
  )
}
