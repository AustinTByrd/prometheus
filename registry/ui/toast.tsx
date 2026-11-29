// @prometheus 0.2.0
"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { chartColorVars, chartTokens } from "@/lib/chart-palette"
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

type ToastVariant = "default" | "success" | "warning" | "destructive"

type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

type ToastAction = {
  label: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

type ToastData = {
  /** Show the dismiss button. Defaults to true. */
  dismissible?: boolean
}

type ToastOptions = {
  id?: string
  description?: React.ReactNode
  /** Button beside the text. Pressing it also dismisses the toast. */
  action?: ToastAction
  /** Show the dismiss button. Defaults to true. */
  dismissible?: boolean
  /** Milliseconds before the toast closes itself. `0` keeps it until dismissed. */
  duration?: number
  /** Called when the toast starts closing. */
  onClose?: () => void
  /** Called once the exit transition has finished. */
  onRemove?: () => void
}

const toastManager = ToastPrimitive.createToastManager<ToastData>()

function addToast(
  variant: ToastVariant,
  title: React.ReactNode,
  { action, dismissible, duration, ...options }: ToastOptions = {}
) {
  const id: string = toastManager.add({
    ...options,
    title,
    type: variant,
    timeout: duration,
    // Destructive toasts interrupt the screen reader. The rest wait their turn.
    priority: variant === "destructive" ? "high" : "low",
    actionProps: action
      ? {
          children: action.label,
          onClick: (event) => {
            action.onClick?.(event)
            toastManager.close(id)
          },
        }
      : undefined,
    data: { dismissible },
  })
  return id
}

type PromiseMessages<Value> = {
  loading: React.ReactNode
  success: React.ReactNode | ((value: Value) => React.ReactNode)
  error: React.ReactNode | ((error: unknown) => React.ReactNode)
}

/**
 * Imperative toasts. Works anywhere once a `ToastProvider` is mounted:
 *
 *     toast("Saved")
 *     toast.success("Invite sent", { description: "Ada will get an email." })
 */
const toast = Object.assign(
  (title: React.ReactNode, options?: ToastOptions) =>
    addToast("default", title, options),
  {
    success: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("success", title, options),
    warning: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("warning", title, options),
    destructive: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("destructive", title, options),
    error: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("destructive", title, options),
    dismiss: (id?: string) => toastManager.close(id),
    update: toastManager.update,
    promise: <Value,>(
      promise: Promise<Value>,
      { loading, success, error }: PromiseMessages<Value>
    ) =>
      toastManager.promise(promise, {
        loading: { title: loading },
        success: (value) => ({
          title: typeof success === "function" ? success(value) : success,
        }),
        error: (reason) => ({
          title: typeof error === "function" ? error(reason) : error,
          priority: "high",
        }),
      }),
  }
)

function ToastProvider({
  toastManager: manager = toastManager,
  timeout = 5000,
  limit = 4,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastPrimitive.Provider
      toastManager={manager}
      timeout={timeout}
      limit={limit}
      {...props}
    />
  )
}

const POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-left": "top-4 left-4 [--toast-dir:1] sm:top-6 sm:left-6",
  "top-center": "top-4 left-1/2 -translate-x-1/2 [--toast-dir:1] sm:top-6",
  "top-right": "top-4 right-4 [--toast-dir:1] sm:top-6 sm:right-6",
  "bottom-left": "bottom-4 left-4 [--toast-dir:-1] sm:bottom-6 sm:left-6",
  "bottom-center":
    "bottom-4 left-1/2 -translate-x-1/2 [--toast-dir:-1] sm:bottom-6",
  "bottom-right": "right-4 bottom-4 [--toast-dir:-1] sm:right-6 sm:bottom-6",
}

const ROOT_EDGE_CLASSES = {
  top: "top-0 origin-top",
  bottom: "bottom-0 origin-bottom",
} as const

const toastRootClassName = [
  "[--gap:0.625rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.06)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--rest-y:calc(var(--toast-dir)*(var(--toast-index)*var(--peek)+var(--shrink)*var(--height)))] [--rest-scale:var(--scale)]",
  "data-expanded:[--rest-y:calc(var(--toast-dir)*(var(--toast-offset-y)+var(--toast-index)*var(--gap)))] data-expanded:[--rest-scale:1]",
  "[--rest:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+var(--rest-y)))_scale(var(--rest-scale))]",
  "absolute right-0 left-0 z-[calc(1000-var(--toast-index))] h-(--height) w-full touch-none outline-none select-none [transform:var(--rest)] data-expanded:h-(--toast-height)",
  "transition-[transform,opacity,height] duration-(--duration-considered) ease-(--ease-standard)",
  "after:absolute after:inset-x-0 after:top-full after:h-[calc(var(--gap)+1px)] after:content-[''] data-[position=top]:after:top-auto data-[position=top]:after:bottom-full",
  "data-limited:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--duration-exit) data-ending-style:ease-(--ease-exit)",
  "data-starting-style:[transform:translateY(calc(var(--toast-dir)*-150%))]",
  "data-ending-style:[transform:translateY(calc(var(--toast-dir)*-150%))]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--rest-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--rest-y))]",
  "data-swiping:transition-none",
  "motion-reduce:transition-[opacity,height] motion-reduce:duration-(--duration-instant) motion-reduce:ease-linear motion-reduce:data-starting-style:[transform:var(--rest)] motion-reduce:data-ending-style:[transform:var(--rest)]!",
].join(" ")

function LoadingIcon() {
  return (
    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />
  )
}

const variantIcons = {
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  destructive: ExclamationCircleIcon,
  loading: LoadingIcon,
} as const

const variantClassNames: Record<ToastVariant | "loading", string> = {
  default: "",
  loading: "[--toast-accent:var(--muted-foreground)] [--toast-accent-wash:var(--muted)]",
  success: "[--toast-accent:var(--bar-text)] [--toast-accent-wash:var(--bar-tag)]",
  warning: "[--toast-accent:var(--bar-text)] [--toast-accent-wash:var(--bar-tag)]",
  destructive:
    "[--toast-accent:var(--destructive)] [--toast-accent-wash:color-mix(in_oklab,var(--destructive)_14%,transparent)]",
}

function variantVars(variant: ToastVariant | "loading"): React.CSSProperties | undefined {
  if (variant === "success") return chartColorVars("sage")
  if (variant === "warning") return chartColorVars("amber")
  return undefined
}

/** Base UI's `promise` sets the type to `loading`, `success`, or `error`. */
function toVariant(type: string | undefined): ToastVariant | "loading" {
  if (type === "error") return "destructive"
  return type === "success" ||
    type === "warning" ||
    type === "destructive" ||
    type === "loading"
    ? type
    : "default"
}

function ToastItem({
  toast: item,
  position,
  ...props
}: Omit<ToastPrimitive.Root.Props, "toast"> & {
  toast: ToastPrimitive.Root.ToastObject<ToastData>
  position: ToastPosition
}) {
  const level = useElevatedLevel(SURFACE_OFFSET.toast)
  const surfaceRef = useCornerRef(OVERLAY_CORNERS.toast)
  const variant = toVariant(item.type)
  const Icon = variant === "default" ? null : variantIcons[variant]
  const edge = position.startsWith("top") ? "top" : "bottom"
  const dismissible = item.data?.dismissible !== false
  const hasText = item.title != null || item.description != null

  return (
    <ToastPrimitive.Root
      toast={item}
      data-slot="toast"
      data-variant={variant}
      data-position={edge}
      swipeDirection={[
        edge === "top" ? "up" : "down",
        position.endsWith("left")
          ? "left"
          : position.endsWith("right")
            ? "right"
            : edge === "top"
              ? "up"
              : "down",
      ]}
      className={cn(toastRootClassName, ROOT_EDGE_CLASSES[edge])}
      {...props}
    >
      <div
        ref={surfaceRef}
        data-slot="toast-surface"
        className={cn(
          "h-full text-sm text-foreground",
          chartTokens,
          surfaceClasses(level, SURFACE_SHADOW_LEVEL.toast),
          variantClassNames[variant]
        )}
        style={{
          borderRadius: cornersCssRadius(OVERLAY_CORNERS.toast),
          ...variantVars(variant),
        }}
      >
        <SurfaceProvider value={level}>
          <ToastPrimitive.Content
            data-slot="toast-content"
            className="flex h-full items-start gap-3 py-3 pr-3 pl-3.5 transition-opacity duration-(--duration-standard) ease-(--ease-standard) data-behind:opacity-0 data-behind:pointer-events-none data-expanded:opacity-100 motion-reduce:duration-(--duration-instant)"
          >
            {Icon ? (
              <span
                aria-hidden
                data-slot="toast-icon"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--toast-accent-wash) text-(--toast-accent) [&_svg]:size-4"
              >
                <Icon />
              </span>
            ) : null}
            {hasText ? (
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
                <ToastPrimitive.Title
                  data-slot="toast-title"
                  className="text-sm leading-5 font-medium"
                />
                <ToastPrimitive.Description
                  data-slot="toast-description"
                  className="text-sm leading-5 text-muted-foreground"
                />
              </div>
            ) : null}
            {item.actionProps ? (
              <ToastPrimitive.Action
                data-slot="toast-action"
                render={<Button size="sm" variant="outlined" />}
              />
            ) : null}
            {dismissible ? (
              <ToastPrimitive.Close
                data-slot="toast-close"
                aria-label="Dismiss notification"
                render={
                  <Button
                    className="-my-0.5 text-muted-foreground"
                    size="icon-sm"
                    variant="ghost"
                  />
                }
              >
                <XMarkIcon />
              </ToastPrimitive.Close>
            ) : null}
          </ToastPrimitive.Content>
        </SurfaceProvider>
      </div>
    </ToastPrimitive.Root>
  )
}

function ToastList({ position }: { position: ToastPosition }) {
  const { toasts } = ToastPrimitive.useToastManager<ToastData>()

  return toasts.map((item) => (
    <ToastItem key={item.id} position={position} toast={item} />
  ))
}

/**
 * Portal and viewport for the stack. Mount one inside `ToastProvider`.
 * The viewport is an `aria-live` region labelled "Notifications", and F6 jumps
 * focus to it.
 */
function Toaster({
  position = "bottom-right",
  className,
  container,
  ...props
}: ToastPrimitive.Viewport.Props & {
  position?: ToastPosition
  container?: ToastPrimitive.Portal.Props["container"]
}) {
  return (
    <ToastPrimitive.Portal container={container}>
      <ToastPrimitive.Viewport
        data-slot="toast-viewport"
        data-position={position}
        className={cn(
          "fixed z-100 w-[calc(100vw-2rem)] outline-none sm:w-90",
          POSITION_CLASSES[position],
          className
        )}
        {...props}
      >
        <ToastList position={position} />
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  )
}

const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  ToastProvider,
  toast,
  useToastManager,
  type ToastAction,
  type ToastOptions,
  type ToastPosition,
  type ToastVariant,
}
