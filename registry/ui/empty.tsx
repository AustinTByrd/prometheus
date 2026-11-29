// @prometheus 0.2.0
"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { CheckIcon, LinkSlashIcon } from "@heroicons/react/16/solid"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { chartTokens } from "@/lib/chart-palette"
import { useElevatedLevel } from "@/lib/elevated"
import { rise } from "@/lib/motion"
import { SURFACE_BG } from "@/lib/surface-classes"
import { cn } from "@/lib/utils"

function Empty({
  icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description: string
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 px-6 py-16 text-center",
        className
      )}
      data-slot="empty"
    >
      {icon ? (
        <div className="text-muted-foreground [&_svg]:size-8">{icon}</div>
      ) : null}
      <div className="flex max-w-sm flex-col gap-1">
        <h2 className="font-display text-xl text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  )
}

export type EmptyStateStatus =
  | "idle"
  | "loading"
  | "syncing"
  | "success"
  | "revealed"

const EASE_ENTER = [0.16, 1, 0.3, 1] as const
const EASE_STANDARD = [0.22, 1, 0.36, 1] as const
const EASE_EXIT = [0.7, 0, 0.84, 0] as const

const DEFAULT_ANNOUNCEMENTS: Record<EmptyStateStatus, string> = {
  idle: "",
  loading: "Starting action",
  syncing: "Syncing",
  success: "Complete",
  revealed: "Content ready",
}

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(extractText).filter(Boolean).join(" ")
  if (React.isValidElement(node)) {
    const { children } = node.props as { children?: React.ReactNode }
    return extractText(children)
  }
  return ""
}

interface EmptyStateContextValue {
  status: EmptyStateStatus
  isRevealed: boolean
  reducedMotion: boolean
  setStatus: (next: EmptyStateStatus) => void
  contentRef: React.RefObject<HTMLDivElement | null>
  markInteraction: () => void
  registerCopyAnnouncement: (text: string) => void
}

const EmptyStateContext = React.createContext<EmptyStateContextValue | null>(
  null
)

function useEmptyState() {
  const ctx = React.useContext(EmptyStateContext)
  if (!ctx) {
    throw new Error("EmptyState parts must be used within EmptyState")
  }
  return ctx
}

export interface EmptyStateProps
  extends useRender.ComponentProps<"div">,
    React.ComponentProps<"div"> {
  /** Controlled status driving the fix-flow takeover. */
  status?: EmptyStateStatus
  /** Initial status when uncontrolled. */
  defaultStatus?: EmptyStateStatus
  /** Called when internal helpers request a status update. */
  onStatusChange?: (status: EmptyStateStatus) => void
  /** Explicit reveal toggle. Defaults to `status === "revealed"`. */
  revealed?: boolean
  /** Override system prefers-reduced-motion. */
  reducedMotion?: boolean
  /** Custom polite screen-reader announcement string or per-status map. */
  announcement?: string | Partial<Record<EmptyStateStatus, string>>
}

function EmptyState({
  status: controlledStatus,
  defaultStatus = "idle",
  onStatusChange,
  revealed,
  reducedMotion: reducedMotionProp,
  announcement,
  render,
  className,
  children,
  ...props
}: EmptyStateProps) {
  const systemReduced = useReducedMotion() ?? false
  const reducedMotion = reducedMotionProp ?? systemReduced

  const [uncontrolledStatus, setUncontrolledStatus] =
    React.useState<EmptyStateStatus>(defaultStatus)
  const isControlled = controlledStatus !== undefined
  const status = isControlled ? controlledStatus : uncontrolledStatus
  const isRevealed = revealed ?? status === "revealed"
  const effectiveStatus: EmptyStateStatus = isRevealed ? "revealed" : status

  const setStatus = React.useCallback(
    (next: EmptyStateStatus) => {
      if (!isControlled) setUncontrolledStatus(next)
      onStatusChange?.(next)
    },
    [isControlled, onStatusChange]
  )

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const interactedRef = React.useRef(false)
  const prevStatusRef = React.useRef<EmptyStateStatus>(effectiveStatus)
  const prevRevealedRef = React.useRef(isRevealed)
  const copyAnnouncementRef = React.useRef("")

  const [liveMessage, setLiveMessage] = React.useState("")

  const markInteraction = React.useCallback(() => {
    interactedRef.current = true
  }, [])

  const registerCopyAnnouncement = React.useCallback((text: string) => {
    copyAnnouncementRef.current = text
  }, [])

  // Announce transitions politely only when status changes, keeping initial mount quiet.
  React.useEffect(() => {
    if (prevStatusRef.current === effectiveStatus) return
    prevStatusRef.current = effectiveStatus

    const explicit =
      typeof announcement === "string"
        ? announcement
        : announcement?.[effectiveStatus]
    const nextMessage =
      explicit ??
      (isRevealed
        ? DEFAULT_ANNOUNCEMENTS.revealed
        : copyAnnouncementRef.current || DEFAULT_ANNOUNCEMENTS[effectiveStatus])
    setLiveMessage(nextMessage)
  }, [effectiveStatus, isRevealed, announcement])

  // Move focus into the revealed content when the user triggered the fix-flow
  // from inside EmptyState, preventing focus loss to document.body.
  React.useEffect(() => {
    const wasRevealed = prevRevealedRef.current
    prevRevealedRef.current = isRevealed

    if (!wasRevealed && isRevealed && interactedRef.current) {
      interactedRef.current = false
      const frame = window.requestAnimationFrame(() => {
        contentRef.current?.focus({ preventScroll: true })
      })
      return () => window.cancelAnimationFrame(frame)
    }

    if (wasRevealed && !isRevealed) {
      interactedRef.current = false
    }
  }, [isRevealed])

  const contextValue = React.useMemo<EmptyStateContextValue>(
    () => ({
      status: effectiveStatus,
      isRevealed,
      reducedMotion,
      setStatus,
      contentRef,
      markInteraction,
      registerCopyAnnouncement,
    }),
    [
      effectiveStatus,
      isRevealed,
      reducedMotion,
      setStatus,
      markInteraction,
      registerCopyAnnouncement,
    ]
  )

  const isBusy = effectiveStatus === "loading" || effectiveStatus === "syncing"

  return (
    <EmptyStateContext.Provider value={contextValue}>
      {useRender({
        defaultTagName: "div",
        ref: rootRef,
        props: mergeProps<"div">(
          {
            "aria-busy": isBusy ? true : undefined,
            className: cn("relative grid overflow-hidden", className),
            "data-revealed": isRevealed ? "" : undefined,
            "data-slot": "empty-state",
            "data-status": effectiveStatus,
            onPointerDownCapture: () => {
              if (!isRevealed) interactedRef.current = true
            },
            onKeyDownCapture: () => {
              if (!isRevealed) interactedRef.current = true
            },
            children: (
              <>
                <span
                  aria-atomic="true"
                  aria-live="polite"
                  className="sr-only"
                  data-slot="empty-state-announcer"
                  role="status"
                >
                  {liveMessage}
                </span>
                {children}
              </>
            ),
          } as React.ComponentProps<"div">,
          props
        ),
        render,
      })}
    </EmptyStateContext.Provider>
  )
}

export interface EmptyStateBackdropProps extends React.ComponentProps<"div"> {
  /** Number of faint ledger rows behind the empty stage. */
  rows?: number
}

const BACKDROP_WIDTHS = [
  ["w-28", "w-16"],
  ["w-36", "w-14"],
  ["w-24", "w-20"],
  ["w-32", "w-12"],
  ["w-28", "w-16"],
  ["w-40", "w-14"],
] as const

function EmptyStateBackdrop({
  rows = 5,
  className,
  ...props
}: EmptyStateBackdropProps) {
  const { status, reducedMotion } = useEmptyState()
  const isSyncing = status === "syncing"

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 flex flex-col justify-center overflow-hidden px-6 select-none",
        "[mask-image:radial-gradient(ellipse_78%_74%_at_50%_50%,rgb(0_0_0_/_0.14)_0%,rgb(0_0_0_/_0.26)_32%,rgb(0_0_0_/_0.88)_64%,transparent_100%)]",
        className
      )}
      data-slot="empty-state-backdrop"
      animate={
        isSyncing && !reducedMotion
          ? { opacity: [0.65, 1, 0.65] }
          : { opacity: 1 }
      }
      transition={
        isSyncing && !reducedMotion
          ? { duration: 2.2, ease: "easeInOut", repeat: Infinity }
          : { duration: 0.24 }
      }
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      <div className="mx-auto flex w-full max-w-lg flex-col">
        {Array.from({ length: rows }, (_, i) => {
          const [primaryW, metaW] =
            BACKDROP_WIDTHS[i % BACKDROP_WIDTHS.length]
          return (
            <div
              className="flex items-center justify-between gap-4 border-b border-border/75 py-4 first:border-t"
              key={i}
            >
              <div className="flex items-center gap-3">
                <span className="size-2 rounded-full bg-foreground/8" />
                <span className={cn("h-2 rounded-full bg-foreground/7", primaryW)} />
              </div>
              <div className="flex items-center gap-2.5">
                <span className={cn("h-2 rounded-full bg-foreground/5", metaW)} />
                <span className="size-4 rounded-full bg-foreground/6" />
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

export interface EmptyStateStageProps
  extends Omit<
    React.ComponentProps<typeof motion.div>,
    "children" | "initial" | "animate" | "exit"
  > {
  children?: React.ReactNode
}

function EmptyStateStage({
  className,
  children,
  ...props
}: EmptyStateStageProps) {
  const { isRevealed, reducedMotion, status } = useEmptyState()

  return (
    <AnimatePresence initial={false}>
      {!isRevealed ? (
        <motion.div
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={cn(
            "relative col-start-1 row-start-1 flex min-h-72 flex-col items-center justify-center gap-5 px-6 py-12 text-center",
            className
          )}
          data-slot="empty-state-stage"
          data-status={status}
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 0.97,
            pointerEvents: "none",
            transition: {
              duration: reducedMotion ? 0.12 : 0.18,
              ease: EASE_EXIT,
            },
          }}
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : rise,
          }}
          key="empty-stage"
          transition={{
            duration: reducedMotion ? 0.12 : 0.24,
            delay: reducedMotion ? 0.04 : 0.1,
            ease: EASE_ENTER,
          }}
          {...props}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export interface EmptyStateNodeProps extends React.ComponentProps<"div"> {
  /** Accent treatment for a destination/brand tile. */
  tone?: "default" | "accent"
}

function EmptyStateNode({
  tone = "default",
  className,
  children,
  ...props
}: EmptyStateNodeProps) {
  const level = useElevatedLevel(1)

  return (
    <div
      className={cn(
        "relative z-10 flex size-12 shrink-0 items-center justify-center rounded-xl border border-border/80 shadow-surface-2 transition-colors duration-(--duration-standard) ease-(--ease-standard) [&_svg]:size-5",
        tone === "accent"
          ? "border-primary/20 bg-primary text-primary-foreground"
          : cn(SURFACE_BG[level], "text-foreground"),
        className
      )}
      data-slot="empty-state-node"
      data-tone={tone}
      {...props}
    >
      {children}
    </div>
  )
}

export interface EmptyStateBridgeProps extends React.ComponentProps<"div"> {
  /** Left endpoint icon or custom node. */
  from: React.ReactNode
  /** Right endpoint icon or custom node. */
  to: React.ReactNode
  /** Tone for the left node tile. */
  fromTone?: "default" | "accent"
  /** Tone for the right node tile. */
  toTone?: "default" | "accent"
  /** Icon shown in the center disconnect badge while idle/loading. */
  disconnectedIcon?: React.ReactNode
  /** Icon shown in the center badge on success. */
  successIcon?: React.ReactNode
}

function EmptyStateBridge({
  from,
  to,
  fromTone = "default",
  toTone = "accent",
  disconnectedIcon,
  successIcon,
  className,
  ...props
}: EmptyStateBridgeProps) {
  const { status, reducedMotion } = useEmptyState()
  const level = useElevatedLevel(1)
  const clipId = React.useId()

  const isConnectedPhase = status === "syncing" || status === "success"
  const isSyncing = status === "syncing"
  const isSuccess = status === "success"

  const connectorWidth = isConnectedPhase ? 68 : 92
  const widthTransition = reducedMotion
    ? { duration: 0.12 }
    : { type: "spring" as const, visualDuration: 0.42, bounce: 0.08 }

  const badgeTransition = reducedMotion
    ? { duration: 0.12 }
    : { type: "spring" as const, duration: 0.36, bounce: 0.3 }

  return (
    <div
      aria-hidden="true"
      className={cn(
        chartTokens,
        "relative z-10 flex items-center justify-center",
        className
      )}
      data-slot="empty-state-bridge"
      data-status={status}
      {...props}
    >
      <EmptyStateNode tone={fromTone}>{from}</EmptyStateNode>

      <motion.div
        animate={{ width: connectorWidth }}
        className="relative flex h-12 shrink-0 items-center justify-center overflow-visible"
        initial={false}
        transition={widthTransition}
      >
        {/* Static dashed rail (idle / loading) */}
        <motion.svg
          animate={{ opacity: isConnectedPhase ? 0 : 1 }}
          className="pointer-events-none absolute inset-x-0 top-1/2 h-3 w-full -translate-y-1/2 text-muted-foreground/45"
          fill="none"
          preserveAspectRatio="none"
          transition={{ duration: 0.18 }}
          viewBox="0 0 92 12"
        >
          <line
            stroke="currentColor"
            strokeDasharray="4 4"
            strokeLinecap="round"
            strokeWidth="1.5"
            x1="2"
            x2="90"
            y1="6"
            y2="6"
          />
        </motion.svg>

        {/* Animated data-transfer stream (syncing) */}
        <motion.svg
          animate={{ opacity: isSyncing ? 1 : 0 }}
          className="pointer-events-none absolute inset-x-0 top-1/2 h-3 w-full -translate-y-1/2 text-foreground/65"
          fill="none"
          preserveAspectRatio="none"
          transition={{ duration: 0.2 }}
          viewBox="0 0 68 12"
        >
          <defs>
            <clipPath id={clipId}>
              <rect height="12" width="64" x="2" y="0" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <motion.g
              animate={
                isSyncing && !reducedMotion ? { x: [0, 12] } : { x: 0 }
              }
              transition={
                isSyncing && !reducedMotion
                  ? { duration: 0.55, ease: "linear", repeat: Infinity }
                  : { duration: 0 }
              }
            >
              <line
                stroke="currentColor"
                strokeDasharray="4 8"
                strokeLinecap="round"
                strokeWidth="2"
                x1="-12"
                x2="84"
                y1="6"
                y2="6"
              />
            </motion.g>
          </g>
        </motion.svg>

        {/* Completed solid sage rail (success) */}
        <motion.div
          animate={{
            opacity: isSuccess ? 1 : 0,
            scaleX: isSuccess ? 1 : 0.4,
          }}
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-(--bc-sage-edge)"
          initial={false}
          transition={
            reducedMotion
              ? { duration: 0.12 }
              : { duration: 0.24, ease: EASE_ENTER }
          }
        />

        {/* Center status emblem: disconnected plug vs sage check */}
        <AnimatePresence initial={false} mode="wait">
          {!isConnectedPhase ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground shadow-surface-1",
                SURFACE_BG[level]
              )}
              data-slot="empty-state-bridge-badge"
              exit={{
                opacity: 0,
                scale: reducedMotion ? 1 : 0.6,
                transition: { duration: 0.14, ease: EASE_EXIT },
              }}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.7 }}
              key="disconnected"
              transition={{ duration: 0.2, ease: EASE_ENTER }}
            >
              {disconnectedIcon ?? <LinkSlashIcon className="size-3.5" />}
            </motion.span>
          ) : isSuccess ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className="relative z-10 flex size-7 items-center justify-center rounded-full bg-(--bc-sage-edge-hover) text-background shadow-surface-2 ring-4 ring-(--bc-sage-tag)"
              data-slot="empty-state-bridge-badge"
              exit={{
                opacity: 0,
                scale: reducedMotion ? 1 : 0.7,
                transition: { duration: 0.12 },
              }}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.4 }}
              key="connected"
              transition={badgeTransition}
            >
              {successIcon ?? <CheckIcon className="size-4" />}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <EmptyStateNode tone={toTone}>{to}</EmptyStateNode>
    </div>
  )
}

export interface EmptyStateVisualProps extends React.ComponentProps<"div"> {
  /** Icon rendered in idle, loading, and syncing states. */
  icon: React.ReactNode
  /** Icon rendered on success. Defaults to Heroicons CheckIcon. */
  successIcon?: React.ReactNode
}

function EmptyStateVisual({
  icon,
  successIcon,
  className,
  ...props
}: EmptyStateVisualProps) {
  const { status, reducedMotion } = useEmptyState()
  const level = useElevatedLevel(1)
  const isSyncing = status === "syncing"
  const isSuccess = status === "success"

  return (
    <div
      aria-hidden="true"
      className={cn(
        chartTokens,
        "relative z-10 flex size-12 items-center justify-center",
        className
      )}
      data-slot="empty-state-visual"
      data-status={status}
      {...props}
    >
      <AnimatePresence initial={false} mode="wait">
        {isSuccess ? (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className="flex size-12 items-center justify-center rounded-full bg-(--bc-sage-edge-hover) text-background shadow-surface-2 ring-4 ring-(--bc-sage-tag)"
            exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.75 }}
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.5 }}
            key="success"
            transition={
              reducedMotion
                ? { duration: 0.12 }
                : { type: "spring", duration: 0.36, bounce: 0.3 }
            }
          >
            {successIcon ?? <CheckIcon className="size-5" />}
          </motion.div>
        ) : (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "relative flex size-12 items-center justify-center rounded-xl border border-border/80 text-muted-foreground shadow-surface-2 [&_svg]:size-6",
              SURFACE_BG[level]
            )}
            exit={{
              opacity: 0,
              scale: reducedMotion ? 1 : 0.85,
              transition: { duration: 0.14, ease: EASE_EXIT },
            }}
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
            key="default"
            transition={{ duration: 0.2, ease: EASE_ENTER }}
          >
            {isSyncing ? (
              <Spinner
                aria-hidden="true"
                className={cn(
                  "size-5 text-foreground",
                  reducedMotion && "animate-none"
                )}
              />
            ) : (
              icon
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export interface EmptyStateHeaderProps extends React.ComponentProps<"div"> {
  /** Optional explicit key controlling when the push-fade transition runs. */
  stepKey?: string
}

function EmptyStateHeader({
  stepKey,
  className,
  children,
  ...props
}: EmptyStateHeaderProps) {
  const { reducedMotion, registerCopyAnnouncement } = useEmptyState()
  const textContent = extractText(children)
  const resolvedKey = stepKey ?? textContent

  React.useEffect(() => {
    registerCopyAnnouncement(textContent)
  }, [textContent, registerCopyAnnouncement])

  return (
    <div
      className={cn("relative z-10 grid w-full max-w-sm place-items-center", className)}
      data-slot="empty-state-header"
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          className="col-start-1 row-start-1 flex w-full flex-col items-center gap-1"
          exit={{
            opacity: 0,
            y: reducedMotion ? 0 : -12,
            filter: reducedMotion ? "blur(0px)" : "blur(4px)",
            transition: {
              duration: reducedMotion ? 0.1 : 0.18,
              ease: EASE_EXIT,
            },
          }}
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : 12,
            filter: reducedMotion ? "blur(0px)" : "blur(4px)",
          }}
          key={resolvedKey}
          transition={{
            duration: reducedMotion ? 0.12 : 0.28,
            ease: EASE_ENTER,
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function EmptyStateTitle({
  render,
  className,
  ...props
}: useRender.ComponentProps<"h2"> & React.ComponentProps<"h2">) {
  return useRender({
    defaultTagName: "h2",
    props: mergeProps<"h2">(
      {
        className: cn(
          "font-display text-xl text-foreground text-balance",
          className
        ),
        "data-slot": "empty-state-title",
      } as React.ComponentProps<"h2">,
      props
    ),
    render,
  })
}

function EmptyStateDescription({
  render,
  className,
  ...props
}: useRender.ComponentProps<"p"> & React.ComponentProps<"p">) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      {
        className: cn(
          "text-sm text-muted-foreground text-pretty",
          className
        ),
        "data-slot": "empty-state-description",
      } as React.ComponentProps<"p">,
      props
    ),
    render,
  })
}

export interface EmptyStateActionsProps
  extends Omit<
    React.ComponentProps<typeof motion.div>,
    "children" | "initial" | "animate" | "exit"
  > {
  /** Statuses in which the action row collapses away to cede focus to the takeover. */
  hideOn?: readonly EmptyStateStatus[]
  children?: React.ReactNode
}

const DEFAULT_HIDE_ON: readonly EmptyStateStatus[] = [
  "syncing",
  "success",
  "revealed",
]

function EmptyStateActions({
  hideOn = DEFAULT_HIDE_ON,
  className,
  children,
  ...props
}: EmptyStateActionsProps) {
  const { status, reducedMotion } = useEmptyState()
  const visible = !hideOn.includes(status)

  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          animate={{ opacity: 1, scale: 1, height: "auto" }}
          className={cn(
            "relative z-10 flex flex-wrap items-center justify-center gap-2 overflow-visible",
            className
          )}
          data-slot="empty-state-actions"
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 0.85,
            height: 0,
            marginTop: -20,
            overflow: "hidden",
            pointerEvents: "none",
            transition: {
              duration: reducedMotion ? 0.12 : 0.24,
              ease: EASE_STANDARD,
            },
          }}
          initial={{
            opacity: 0,
            scale: reducedMotion ? 1 : 0.92,
            height: 0,
          }}
          key="empty-actions"
          transition={{
            duration: reducedMotion ? 0.12 : 0.24,
            ease: EASE_ENTER,
          }}
          {...props}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export interface EmptyStateActionProps
  extends React.ComponentProps<typeof Button> {
  /** Override loading state. Defaults to `status === "loading"`. */
  loading?: boolean
  /** Accessible label announced while loading. */
  loadingLabel?: string
}

function EmptyStateAction({
  variant = "primary",
  pill = true,
  size = "default",
  loading: loadingProp,
  loadingLabel = "Working…",
  disabled,
  onClick,
  children,
  className,
  "aria-label": ariaLabel,
  ...props
}: EmptyStateActionProps) {
  const { status, reducedMotion, markInteraction } = useEmptyState()
  const isLoading = loadingProp ?? status === "loading"

  return (
    <Button
      aria-busy={isLoading ? true : undefined}
      aria-label={isLoading ? loadingLabel : ariaLabel}
      className={cn("min-w-28", className)}
      data-loading={isLoading ? "" : undefined}
      data-slot="empty-state-action"
      disabled={disabled || isLoading}
      onClick={(event) => {
        markInteraction()
        onClick?.(event)
      }}
      pill={pill}
      size={size}
      variant={variant}
      {...props}
    >
      <span className="grid place-items-center">
        <span
          aria-hidden={isLoading ? true : undefined}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-[opacity,transform] duration-(--duration-fast) ease-(--ease-standard)",
            isLoading
              ? "scale-90 opacity-0 motion-reduce:scale-100"
              : "scale-100 opacity-100"
          )}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center transition-[opacity,transform] duration-(--duration-fast) ease-(--ease-standard)",
            isLoading
              ? "scale-100 opacity-100"
              : "pointer-events-none scale-75 opacity-0 motion-reduce:scale-100"
          )}
        >
          <Spinner
            aria-hidden="true"
            className={cn("size-4", reducedMotion && "animate-none")}
          />
        </span>
      </span>
    </Button>
  )
}

export interface EmptyStateContentProps
  extends Omit<
    React.ComponentProps<typeof motion.div>,
    "children" | "initial" | "animate" | "exit"
  > {
  children?: React.ReactNode
}

function EmptyStateContent({
  className,
  children,
  ...props
}: EmptyStateContentProps) {
  const { isRevealed, reducedMotion, contentRef } = useEmptyState()

  return (
    <AnimatePresence initial={false}>
      {isRevealed ? (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className={cn("col-start-1 row-start-1 w-full outline-none", className)}
          data-slot="empty-state-content"
          exit={{
            opacity: 0,
            y: reducedMotion ? 0 : 4,
            pointerEvents: "none",
            transition: {
              duration: reducedMotion ? 0.1 : 0.16,
              ease: EASE_EXIT,
            },
          }}
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : 10,
          }}
          key="empty-content"
          ref={contentRef}
          tabIndex={-1}
          transition={{
            duration: reducedMotion ? 0.12 : 0.28,
            delay: reducedMotion ? 0.06 : 0.15,
            ease: EASE_ENTER,
          }}
          {...props}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export {
  Empty,
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateBackdrop,
  EmptyStateBridge,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateNode,
  EmptyStateStage,
  EmptyStateTitle,
  EmptyStateVisual,
  useEmptyState,
}
