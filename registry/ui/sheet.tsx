// @prometheus 0.2.0
"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  DragHandleGrip,
  useDragHandle,
  type DragHandleOrientation,
} from "@/lib/drag-handle"
import { useElevatedLevel } from "@/lib/elevated"
import {
  OVERLAY_CORNERS,
  composeRefs,
  cornersCssRadius,
  useCornerRef,
} from "@/lib/smooth-corners"
import {
  SURFACE_OFFSET,
  SURFACE_SHADOW_LEVEL,
  surfaceClasses,
} from "@/lib/surface-classes"
import { SurfaceProvider } from "@/lib/surface-context"
import { XMarkIcon } from "@heroicons/react/16/solid"

type SheetSide = "top" | "right" | "bottom" | "left"

type SheetContextValue = {
  close: () => void
}

const SheetContext = React.createContext<SheetContextValue | null>(null)

function useSheetContext() {
  return React.useContext(SheetContext)
}

function rubberBand(overflow: number, maxOverdrag: number) {
  if (overflow <= 0) return 0
  return (maxOverdrag * overflow) / (overflow + maxOverdrag)
}

function Sheet({
  actionsRef: externalActionsRef,
  ...props
}: SheetPrimitive.Root.Props) {
  const internalActionsRef = React.useRef<SheetPrimitive.Root.Actions>({
    unmount: () => {},
    close: () => {},
  })
  const actionsRef = externalActionsRef ?? internalActionsRef

  const close = React.useCallback(() => {
    actionsRef.current?.close()
  }, [actionsRef])

  const contextValue = React.useMemo(() => ({ close }), [close])

  return (
    <SheetContext.Provider value={contextValue}>
      <SheetPrimitive.Root
        data-slot="sheet"
        actionsRef={actionsRef}
        {...props}
      />
    </SheetContext.Provider>
  )
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ className, ...props }: SheetPrimitive.Portal.Props) {
  return (
    <SheetPrimitive.Portal
      data-slot="sheet-portal"
      className={cn("relative z-50", className)}
      {...props}
    />
  )
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/10 transition-opacity duration-200 ease-(--ease-standard) data-ending-style:opacity-0 data-ending-style:duration-160 data-starting-style:opacity-0",
        className,
      )}
      {...props}
    />
  )
}

type SheetDragHandleProps = Omit<React.ComponentProps<"button">, "children"> & {
  side: SheetSide
  mode?: "resize" | "dismiss"
  dragging?: boolean
  size?: number
  minSize?: number
  maxSize?: number
  gripClassName?: string
}

function SheetDragHandle({
  side,
  mode = "dismiss",
  dragging = false,
  size,
  minSize,
  maxSize,
  className,
  gripClassName,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onFocus,
  onBlur,
  ref: forwardedRef,
  ...props
}: SheetDragHandleProps) {
  const isVerticalEdge = side === "left" || side === "right"
  const orientation: DragHandleOrientation = isVerticalEdge
    ? "vertical"
    : "horizontal"

  const handle = useDragHandle<HTMLButtonElement>({
    orientation,
    dragging,
    restVisibility: "centered",
    inset: 28,
    gripLength: 36,
    ref: forwardedRef,
  })

  const isResize = mode === "resize"
  const roundedSize = size !== undefined ? Math.round(size) : undefined

  return (
    <button
      ref={handle.ref}
      type="button"
      data-slot="sheet-drag-handle"
      data-side={side}
      data-mode={mode}
      {...handle.dataAttributes}
      role={isResize ? "separator" : undefined}
      aria-orientation={isResize ? orientation : undefined}
      aria-label={isResize ? "Resize sheet" : "Drag to close sheet"}
      aria-valuenow={isResize ? roundedSize : undefined}
      aria-valuemin={isResize ? minSize : undefined}
      aria-valuemax={isResize ? maxSize : undefined}
      aria-valuetext={
        isResize && roundedSize !== undefined
          ? `${roundedSize} pixels`
          : undefined
      }
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        handle.handlers.onPointerEnter(event)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        handle.handlers.onPointerMove(event)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        handle.handlers.onPointerLeave(event)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        handle.handlers.onFocus(event)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        handle.handlers.onBlur()
      }}
      className={cn(
        "absolute z-20 flex touch-none items-center justify-center outline-none select-none",
        side === "right" && "inset-y-0 left-0 w-4",
        side === "left" && "inset-y-0 right-0 w-4",
        side === "bottom" && "inset-x-0 top-0 h-4",
        side === "top" && "inset-x-0 bottom-0 h-4",
        isResize
          ? isVerticalEdge
            ? "cursor-ew-resize"
            : "cursor-ns-resize"
          : "cursor-grab active:cursor-grabbing",
        className,
      )}
      {...props}
    >
      <DragHandleGrip handle={handle} className={gripClassName} />
    </button>
  )
}

type SheetContentProps = SheetPrimitive.Popup.Props & {
  side?: SheetSide
  showCloseButton?: boolean
  resizable?: boolean
  showDragHandle?: boolean
  defaultSize?: number
  minSize?: number
  maxSize?: number
  onSizeChange?: (size: number) => void
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  resizable = false,
  showDragHandle,
  defaultSize,
  minSize,
  maxSize,
  onSizeChange,
  style,
  ref: forwardedRef,
  ...props
}: SheetContentProps) {
  const sheet = useSheetContext()
  const level = useElevatedLevel(SURFACE_OFFSET.dialog)
  const cornerRef = useCornerRef<HTMLDivElement>(OVERLAY_CORNERS.dialog)
  const surfaceElRef = React.useRef<HTMLDivElement | null>(null)
  const surfaceRef = React.useMemo(
    () => composeRefs<HTMLDivElement>(cornerRef, surfaceElRef),
    [cornerRef],
  )

  const isHorizontalSheet = side === "left" || side === "right"
  const resolvedDefaultSize = defaultSize ?? (isHorizontalSheet ? 384 : 320)
  const resolvedMinSize = minSize ?? (isHorizontalSheet ? 280 : 180)
  const resolvedMaxSize = maxSize ?? (isHorizontalSheet ? 680 : 560)
  const hasDragHandle = showDragHandle ?? resizable

  const [size, setSize] = React.useState(resolvedDefaultSize)
  const [dragSize, setDragSize] = React.useState<number | null>(null)
  const [dismissOffset, setDismissOffset] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const dismissResetRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    setSize(resolvedDefaultSize)
    setDragSize(null)
    setDismissOffset(0)
    setDragging(false)
  }, [side, resolvedDefaultSize])

  React.useEffect(() => {
    return () => {
      if (dismissResetRef.current !== null) {
        window.clearTimeout(dismissResetRef.current)
      }
    }
  }, [])

  const clampSize = React.useCallback(
    (next: number) => {
      const viewportLimit =
        typeof window === "undefined"
          ? resolvedMaxSize
          : (isHorizontalSheet ? window.innerWidth : window.innerHeight) - 16
      const effectiveMax = Math.max(
        resolvedMinSize,
        Math.min(resolvedMaxSize, viewportLimit),
      )
      return Math.round(Math.min(Math.max(next, resolvedMinSize), effectiveMax))
    },
    [isHorizontalSheet, resolvedMaxSize, resolvedMinSize],
  )

  const commitSize = React.useCallback(
    (next: number) => {
      const clamped = clampSize(next)
      setSize(clamped)
      onSizeChange?.(clamped)
    },
    [clampSize, onSizeChange],
  )

  const handlePointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 || !hasDragHandle) return
      event.preventDefault()

      const target = event.currentTarget
      const pointerId = event.pointerId
      const startCoord = isHorizontalSheet ? event.clientX : event.clientY
      const growSign = side === "left" || side === "top" ? 1 : -1
      const rect = surfaceElRef.current?.getBoundingClientRect()
      const measuredDimension = rect
        ? isHorizontalSheet
          ? rect.width
          : rect.height
        : size

      try {
        target.setPointerCapture(pointerId)
      } catch {}

      setDragging(true)

      if (resizable) {
        const startDimension = measuredDimension
        let latestRaw = startDimension

        const viewportLimit =
          (isHorizontalSheet ? window.innerWidth : window.innerHeight) - 16
        const effectiveMax = Math.max(
          resolvedMinSize,
          Math.min(resolvedMaxSize, viewportLimit),
        )

        const onMove = (moveEvent: PointerEvent) => {
          if (moveEvent.pointerId !== pointerId) return
          const coord = isHorizontalSheet
            ? moveEvent.clientX
            : moveEvent.clientY
          const delta = (coord - startCoord) * growSign
          const raw = startDimension + delta
          latestRaw = raw

          let visual = raw
          if (raw < resolvedMinSize) {
            visual = resolvedMinSize - rubberBand(resolvedMinSize - raw, 32)
          } else if (raw > effectiveMax) {
            visual = effectiveMax + rubberBand(raw - effectiveMax, 32)
          }
          setDragSize(visual)
        }

        const finish = (endEvent: PointerEvent) => {
          if (endEvent.pointerId !== pointerId) return
          cleanup()
          setDragging(false)
          setDragSize(null)
          commitSize(latestRaw)
        }

        const cleanup = () => {
          target.removeEventListener("pointermove", onMove)
          target.removeEventListener("pointerup", finish)
          target.removeEventListener("pointercancel", finish)
          try {
            if (target.hasPointerCapture(pointerId)) {
              target.releasePointerCapture(pointerId)
            }
          } catch {}
        }

        target.addEventListener("pointermove", onMove)
        target.addEventListener("pointerup", finish)
        target.addEventListener("pointercancel", finish)
        return
      }

      const dismissSign = -growSign
      let latestProgress = 0
      let prevCoord = startCoord
      let prevTime = performance.now()
      let velocity = 0

      const onMove = (moveEvent: PointerEvent) => {
        if (moveEvent.pointerId !== pointerId) return
        const coord = isHorizontalSheet ? moveEvent.clientX : moveEvent.clientY
        const now = performance.now()
        const dt = Math.max(1, now - prevTime)
        velocity = ((coord - prevCoord) * dismissSign) / dt
        prevCoord = coord
        prevTime = now

        const progress = (coord - startCoord) * dismissSign
        latestProgress = progress

        const visualOffset =
          progress >= 0
            ? progress * dismissSign
            : -rubberBand(-progress, 24) * dismissSign
        setDismissOffset(visualOffset)
      }

      const finish = (endEvent: PointerEvent) => {
        if (endEvent.pointerId !== pointerId) return
        cleanup()
        setDragging(false)

        const threshold = Math.min(110, measuredDimension * 0.28)
        const shouldDismiss =
          endEvent.type !== "pointercancel" &&
          (latestProgress >= threshold ||
            (latestProgress >= 32 && velocity > 0.45))

        if (shouldDismiss && sheet) {
          setDismissOffset((latestProgress + 48) * dismissSign)
          sheet.close()
          if (dismissResetRef.current !== null) {
            window.clearTimeout(dismissResetRef.current)
          }
          dismissResetRef.current = window.setTimeout(() => {
            setDismissOffset(0)
            dismissResetRef.current = null
          }, 350)
        } else {
          setDismissOffset(0)
        }
      }

      const cleanup = () => {
        target.removeEventListener("pointermove", onMove)
        target.removeEventListener("pointerup", finish)
        target.removeEventListener("pointercancel", finish)
        try {
          if (target.hasPointerCapture(pointerId)) {
            target.releasePointerCapture(pointerId)
          }
        } catch {}
      }

      target.addEventListener("pointermove", onMove)
      target.addEventListener("pointerup", finish)
      target.addEventListener("pointercancel", finish)
    },
    [
      commitSize,
      hasDragHandle,
      isHorizontalSheet,
      resizable,
      resolvedMaxSize,
      resolvedMinSize,
      sheet,
      side,
      size,
    ],
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (!hasDragHandle) return

      if (!resizable) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          sheet?.close()
        }
        return
      }

      const step = event.shiftKey ? 8 : 16
      const growSign = side === "left" || side === "top" ? 1 : -1

      if (isHorizontalSheet) {
        if (event.key === "ArrowRight") {
          event.preventDefault()
          commitSize(size + step * growSign)
        } else if (event.key === "ArrowLeft") {
          event.preventDefault()
          commitSize(size - step * growSign)
        }
      } else {
        if (event.key === "ArrowDown") {
          event.preventDefault()
          commitSize(size + step * growSign)
        } else if (event.key === "ArrowUp") {
          event.preventDefault()
          commitSize(size - step * growSign)
        }
      }

      if (event.key === "Home") {
        event.preventDefault()
        commitSize(resolvedMinSize)
      } else if (event.key === "End") {
        event.preventDefault()
        commitSize(resolvedMaxSize)
      } else if (event.key === "Enter") {
        event.preventDefault()
        commitSize(resolvedDefaultSize)
      }
    },
    [
      commitSize,
      hasDragHandle,
      isHorizontalSheet,
      resizable,
      resolvedDefaultSize,
      resolvedMaxSize,
      resolvedMinSize,
      sheet,
      side,
      size,
    ],
  )

  const activeSize = dragSize ?? size
  const surfaceStyle: React.CSSProperties = {
    borderRadius: cornersCssRadius(OVERLAY_CORNERS.dialog),
    ...(resizable
      ? isHorizontalSheet
        ? { width: `${activeSize}px`, maxWidth: "calc(100vw - 1rem)" }
        : { height: `${activeSize}px`, maxHeight: "calc(100dvh - 1rem)" }
      : {}),
  }

  const popupStyle: React.CSSProperties = {
    ...style,
    ...(dismissOffset !== 0
      ? {
          translate: isHorizontalSheet
            ? `${dismissOffset}px 0px`
            : `0px ${dismissOffset}px`,
        }
      : {}),
  }

  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        ref={forwardedRef}
        data-slot="sheet-content"
        data-side={side}
        data-resizable={resizable ? "" : undefined}
        data-dragging={dragging ? "" : undefined}
        style={popupStyle}
        className={cn(
          "fixed z-50 flex [transition:translate_var(--sheet-move)_var(--ease-enter),opacity_var(--sheet-fade)_var(--ease-standard),filter_var(--sheet-fade)_var(--ease-standard)] [--sheet-fade:200ms] [--sheet-move:320ms] data-dragging:transition-none! data-ending-style:opacity-0 data-ending-style:blur-[4px] data-ending-style:[--sheet-fade:160ms] data-ending-style:[--sheet-move:200ms] data-starting-style:opacity-0 data-starting-style:blur-[4px] motion-reduce:data-ending-style:translate-0 motion-reduce:data-starting-style:translate-0 data-[side=bottom]:inset-x-2 data-[side=bottom]:bottom-2 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-2 data-[side=left]:left-2 data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-2 data-[side=right]:right-2 data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-2 data-[side=top]:top-2 data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]",
        )}
        {...props}
      >
        <div
          ref={surfaceRef}
          data-slot="sheet-surface"
          data-side={side}
          data-resizable={resizable ? "" : undefined}
          data-dragging={dragging ? "" : undefined}
          className={cn(
            "relative flex w-full flex-col gap-4 bg-clip-padding text-sm text-foreground",
            !resizable &&
              "data-[side=left]:w-[75vw] data-[side=left]:sm:max-w-sm data-[side=right]:w-[75vw] data-[side=right]:sm:max-w-sm",
            resizable &&
              !dragging &&
              "motion-safe:transition-[width,height] motion-safe:duration-(--duration-fast) motion-safe:ease-(--ease-standard)",
            surfaceClasses(level, SURFACE_SHADOW_LEVEL.dialog),
            className,
          )}
          style={surfaceStyle}
        >
          <SurfaceProvider value={level}>
            {hasDragHandle && (
              <SheetDragHandle
                side={side}
                mode={resizable ? "resize" : "dismiss"}
                dragging={dragging}
                size={resizable ? activeSize : undefined}
                minSize={resizable ? resolvedMinSize : undefined}
                maxSize={resizable ? resolvedMaxSize : undefined}
                onPointerDown={handlePointerDown}
                onDoubleClick={
                  resizable
                    ? () => commitSize(resolvedDefaultSize)
                    : undefined
                }
                onKeyDown={handleKeyDown}
              />
            )}
            {children}
            {showCloseButton && (
              <SheetPrimitive.Close
                data-slot="sheet-close"
                render={
                  <Button
                    variant="ghost"
                    className="absolute top-3 right-3 z-30"
                    size="icon-sm"
                  />
                }
              >
                <XMarkIcon />
                <span className="sr-only">Close</span>
              </SheetPrimitive.Close>
            )}
          </SurfaceProvider>
        </div>
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-display text-xl text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetDragHandle,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
