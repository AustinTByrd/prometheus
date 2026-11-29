// @prometheus 0.2.0
"use client"

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type ComponentProps,
  type ReactNode,
  type RefAttributes,
} from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cva, type VariantProps } from "class-variance-authority"

import { useElevatedLevel } from "@/lib/elevated"
import {
  OVERLAY_CORNERS,
  cornersCssRadius,
  useCornerRef,
} from "@/lib/smooth-corners"
import {
  SURFACE_OFFSET,
  SURFACE_SHADOW_LEVEL,
  surfaceClasses,
} from "@/lib/surface-classes"
import { SurfaceProvider } from "@/lib/surface-context"
import { cn } from "@/lib/utils"

const PopoverPopupMotionContext = createContext(false)

const popoverArrowClassName =
  "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5"

const popoverArrowMotionClassName =
  "duration-(--duration-fast) data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-[instant]:animate-none"

const popoverMotionClassName =
  "relative isolate z-50 w-fit origin-(--transform-origin) outline-none duration-(--duration-fast) ease-(--ease-enter) data-closed:duration-(--duration-exit) data-closed:ease-(--ease-exit) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[instant=click]:animate-none data-[instant=dismiss]:animate-none data-[instant=focus]:animate-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"

const popoverContentVariants = cva(
  "relative z-10 flex max-w-[calc(100vw-2rem)] flex-col text-sm text-foreground",
  {
    variants: {
      variant: {
        default: "w-72 gap-3 p-3.5",
        preview: "w-80 gap-2.5 p-3",
      },
      size: {
        sm: "w-64",
        default: "",
        lg: "w-96",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Popover<Payload = unknown>({
  ...props
}: PopoverPrimitive.Root.Props<Payload>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger<Payload = unknown>({
  ...props
}: PopoverPrimitive.Trigger.Props<Payload> & RefAttributes<HTMLElement>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverSourceChip<Payload = unknown>({
  className,
  index,
  openOnHover = true,
  delay = 180,
  closeDelay = 120,
  children,
  ...props
}: PopoverPrimitive.Trigger.Props<Payload> &
  RefAttributes<HTMLElement> & {
    /** Optional citation number or short prefix shown before the source label. */
    index?: ReactNode
  }) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-source-chip"
      openOnHover={openOnHover}
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 align-baseline text-xs font-medium text-foreground/80 transition-[background-color,color,border-color] duration-(--duration-fast) ease-(--ease-standard) outline-none select-none hover:border-foreground/20 hover:bg-hover hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-foreground/25 data-popup-open:bg-hover data-popup-open:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    >
      {index != null ? (
        <span
          data-slot="popover-source-chip-index"
          className="font-mono text-[0.65rem] tabular-nums text-muted-foreground"
        >
          {index}
        </span>
      ) : null}
      {children}
    </PopoverPrimitive.Trigger>
  )
}

function PopoverPortal({ ...props }: PopoverPrimitive.Portal.Props) {
  return <PopoverPrimitive.Portal data-slot="popover-portal" {...props} />
}

function PopoverBackdrop({
  className,
  ...props
}: PopoverPrimitive.Backdrop.Props) {
  return (
    <PopoverPrimitive.Backdrop
      data-slot="popover-backdrop"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-(--duration-fast) supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  )
}

function PopoverPositioner({
  className,
  sideOffset = 6,
  arrowPadding = 8,
  ...props
}: PopoverPrimitive.Positioner.Props) {
  return (
    <PopoverPrimitive.Positioner
      data-slot="popover-positioner"
      sideOffset={sideOffset}
      arrowPadding={arrowPadding}
      className={cn(
        "isolate z-50 has-data-[slot=popover-viewport]:h-(--positioner-height) has-data-[slot=popover-viewport]:w-(--positioner-width)",
        className,
      )}
      {...props}
    />
  )
}

function PopoverArrow({
  className,
  ...props
}: PopoverPrimitive.Arrow.Props) {
  const level = useElevatedLevel(SURFACE_OFFSET.popover)
  const insidePopupMotion = useContext(PopoverPopupMotionContext)

  return (
    <PopoverPrimitive.Arrow
      data-slot="popover-arrow"
      className={cn(
        popoverArrowClassName,
        insidePopupMotion ? null : popoverArrowMotionClassName,
        surfaceClasses(level, SURFACE_SHADOW_LEVEL.popover),
        className,
      )}
      {...props}
    />
  )
}

function PopoverViewport({
  className,
  ...props
}: PopoverPrimitive.Viewport.Props) {
  return (
    <PopoverPrimitive.Viewport
      data-slot="popover-viewport"
      className={cn("relative", className)}
      {...props}
    />
  )
}

function partitionPopoverChildren(children: ReactNode) {
  const arrows: ReactNode[] = []
  const content: ReactNode[] = []

  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === PopoverArrow) {
      arrows.push(child)
    } else {
      content.push(child)
    }
  }

  return { arrows, content }
}

function PopoverPopup({
  className,
  variant,
  size,
  children,
  ref: forwardedRef,
  ...props
}: PopoverPrimitive.Popup.Props &
  VariantProps<typeof popoverContentVariants>) {
  const level = useElevatedLevel(SURFACE_OFFSET.popover)
  const surfaceRef = useCornerRef<HTMLDivElement>(OVERLAY_CORNERS.popover)
  const { arrows, content } = partitionPopoverChildren(children)

  return (
    <PopoverPrimitive.Popup
      ref={forwardedRef}
      data-slot="popover-content"
      className={popoverMotionClassName}
      {...props}
    >
      <PopoverPopupMotionContext.Provider value={true}>
        {arrows}
        <div
          ref={surfaceRef}
          data-slot="popover-surface"
          className={cn(
            popoverContentVariants({ variant, size }),
            surfaceClasses(level, SURFACE_SHADOW_LEVEL.popover),
            className,
          )}
          style={{ borderRadius: cornersCssRadius(OVERLAY_CORNERS.popover) }}
        >
          <SurfaceProvider value={level}>{content}</SurfaceProvider>
        </div>
      </PopoverPopupMotionContext.Provider>
    </PopoverPrimitive.Popup>
  )
}

function PopoverContent({
  className,
  variant,
  size,
  side = "bottom",
  sideOffset,
  align = "center",
  alignOffset,
  arrowPadding,
  collisionBoundary,
  collisionPadding,
  sticky,
  positionMethod,
  showArrow = false,
  children,
  container,
  keepMounted,
  ref: forwardedRef,
  ...props
}: PopoverPrimitive.Popup.Props &
  VariantProps<typeof popoverContentVariants> &
  Pick<
    PopoverPrimitive.Positioner.Props,
    | "align"
    | "alignOffset"
    | "side"
    | "sideOffset"
    | "arrowPadding"
    | "collisionBoundary"
    | "collisionPadding"
    | "sticky"
    | "positionMethod"
  > & {
    showArrow?: boolean
    container?: PopoverPrimitive.Portal.Props["container"]
    keepMounted?: PopoverPrimitive.Portal.Props["keepMounted"]
  }) {
  return (
    <PopoverPortal container={container} keepMounted={keepMounted}>
      <PopoverPositioner
        side={side}
        sideOffset={sideOffset ?? (showArrow ? 10 : 6)}
        align={align}
        alignOffset={alignOffset}
        arrowPadding={arrowPadding}
        collisionBoundary={collisionBoundary}
        collisionPadding={collisionPadding}
        sticky={sticky}
        positionMethod={positionMethod}
      >
        {/* The squircle clips the surface, so the arrow stays in the popup, above the shadow. */}
        <PopoverPopup
          ref={forwardedRef}
          variant={variant}
          size={size}
          className={className}
          {...props}
        >
          {showArrow ? <PopoverArrow /> : null}
          {children}
        </PopoverPopup>
      </PopoverPositioner>
    </PopoverPortal>
  )
}

function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-sm text-foreground/75", className)}
      {...props}
    />
  )
}

function PopoverFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs text-foreground/75",
        className,
      )}
      {...props}
    />
  )
}

function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

const createPopoverHandle = PopoverPrimitive.createHandle

export {
  Popover,
  PopoverTrigger,
  PopoverSourceChip,
  PopoverPortal,
  PopoverBackdrop,
  PopoverPositioner,
  PopoverPopup,
  PopoverArrow,
  PopoverViewport,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverFooter,
  PopoverClose,
  createPopoverHandle,
  popoverContentVariants,
}
