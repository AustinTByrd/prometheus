// @prometheus 0.2.0
"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"
import { useElevatedLevel } from "@/lib/elevated"
import { SURFACE_BG } from "@/lib/surface-classes"
import { cn } from "@/lib/utils"

/** One step above the substrate, matching Input so the field reads as a well. */
const INPUT_LIFT = 1

const MASK_CHAR = "•"
const DEFAULT_DURATION_MS = 190
const TARGET_WAVE_MS = 360
const MAX_ANIMATED_GLYPHS = 64
const MORPH_EASE = [0.22, 1, 0.36, 1] as const
const EYE_EASE = [0.22, 1, 0.36, 1] as const
const EYE_DURATION_S = 0.17

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function queryPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false)

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const media = window.matchMedia(REDUCED_MOTION_QUERY)
    setReduced(media.matches)
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  return reduced
}

type FocusModality = "keyboard" | "pointer"

let focusModality: FocusModality = "pointer"
let focusModalityBound = false

function ensureFocusModalityListeners() {
  if (focusModalityBound || typeof window === "undefined") return
  focusModalityBound = true
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.metaKey || event.altKey || event.ctrlKey) return
      focusModality = "keyboard"
    },
    true,
  )
  window.addEventListener(
    "pointerdown",
    () => {
      focusModality = "pointer"
    },
    true,
  )
}

let measureCtx: CanvasRenderingContext2D | null = null

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null
  if (!measureCtx) {
    measureCtx = document.createElement("canvas").getContext("2d")
  }
  return measureCtx
}

type MorphGlyph = {
  index: number
  fromChar: string
  toChar: string
  fromX: number
  toX: number
  delaySec: number
}

type MorphRun = {
  id: number
  glyphs: MorphGlyph[]
  durationSec: number
  scrollLeft: number
  totalMs: number
}

function measureMorphRun(
  id: number,
  input: HTMLInputElement,
  value: string,
  toVisible: boolean,
  durationMs: number,
  staggerOverrideMs?: number,
): MorphRun | null {
  const chars = Array.from(value)
  if (chars.length === 0) return null

  const ctx = getMeasureContext()
  const style = getComputedStyle(input)
  const letterSpacingPx =
    style.letterSpacing === "normal"
      ? 0
      : Number.parseFloat(style.letterSpacing) || 0

  if (ctx) {
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    if ("letterSpacing" in ctx) {
      ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        "0px"
    }
  }

  const measureWidth = (text: string) => {
    if (!ctx) return text.length * 8
    return ctx.measureText(text).width
  }

  const bulletAdvance = measureWidth(MASK_CHAR) + letterSpacingPx
  const scrollLeft = input.scrollLeft
  const viewportWidth = input.clientWidth || 320
  const minVisibleX = scrollLeft - 32
  const maxVisibleX = scrollLeft + viewportWidth + 32

  const visibleEntries: {
    index: number
    fromChar: string
    toChar: string
    fromX: number
    toX: number
  }[] = []

  let prefix = ""
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const textX = measureWidth(prefix) + i * letterSpacingPx
    const dotX = i * bulletAdvance
    prefix += ch

    const inView =
      (textX >= minVisibleX && textX <= maxVisibleX) ||
      (dotX >= minVisibleX && dotX <= maxVisibleX)

    if (!inView) continue

    visibleEntries.push({
      index: i,
      fromChar: toVisible ? MASK_CHAR : ch,
      toChar: toVisible ? ch : MASK_CHAR,
      fromX: toVisible ? dotX : textX,
      toX: toVisible ? textX : dotX,
    })

    if (visibleEntries.length >= MAX_ANIMATED_GLYPHS) break
  }

  if (visibleEntries.length === 0) return null

  const count = visibleEntries.length
  const clampedDurationMs = Math.max(80, durationMs)
  const staggerMs =
    staggerOverrideMs !== undefined
      ? Math.max(0, staggerOverrideMs)
      : count <= 1
        ? 0
        : Math.min(18, Math.max(6, (TARGET_WAVE_MS - clampedDurationMs) / (count - 1)))

  const glyphs: MorphGlyph[] = visibleEntries.map((entry, order) => ({
    ...entry,
    delaySec: (order * staggerMs) / 1000,
  }))

  const totalMs = Math.ceil((count - 1) * staggerMs + clampedDurationMs) + 24

  return {
    id,
    glyphs,
    durationSec: clampedDurationMs / 1000,
    scrollLeft,
    totalMs,
  }
}

const CLOSED_LID_PATH = "M 2.5 8 Q 10 14.5 17.5 8"
const OPEN_LID_PATH = "M 2.5 10.5 Q 10 4 17.5 10.5"

const LASHES = [
  { id: "left", d: "M 6.25 10.44 L 5.1 12.6" },
  { id: "center", d: "M 10 11.25 L 10 13.85" },
  { id: "right", d: "M 13.75 10.44 L 14.9 12.6" },
] as const

function PasswordEyeIcon({
  visible,
  reduceMotion,
  className,
}: {
  visible: boolean
  reduceMotion: boolean
  className?: string
}) {
  const transition = reduceMotion
    ? { duration: 0.08 }
    : { duration: EYE_DURATION_S, ease: EYE_EASE }

  return (
    <svg
      aria-hidden="true"
      className={cn("size-4 shrink-0 overflow-visible", className)}
      fill="none"
      viewBox="0 0 20 20"
    >
      <motion.path
        animate={{ d: visible ? OPEN_LID_PATH : CLOSED_LID_PATH }}
        initial={false}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        transition={reduceMotion ? { duration: 0 } : transition}
      />
      {LASHES.map((lash) => (
        <motion.path
          animate={{
            opacity: visible ? 0 : 1,
            pathLength: visible ? 0 : 1,
          }}
          d={lash.d}
          initial={false}
          key={lash.id}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.65"
          transition={
            reduceMotion
              ? { duration: 0.08 }
              : {
                  duration: EYE_DURATION_S * 0.85,
                  ease: EYE_EASE,
                }
          }
        />
      ))}
      <motion.circle
        animate={{
          opacity: visible ? 1 : 0,
          scale: visible ? 1 : 0.25,
        }}
        cx="10"
        cy="12"
        fill="currentColor"
        initial={false}
        r="2.25"
        style={{ transformOrigin: "10px 12px" }}
        transition={
          reduceMotion
            ? { duration: 0.08 }
            : {
                duration: EYE_DURATION_S,
                ease: EYE_EASE,
              }
        }
      />
    </svg>
  )
}

const passwordInputVariants = cva(
  "group/password-input relative flex w-full min-w-0 cursor-text items-center rounded-sm border bg-clip-padding text-base transition-[border-color,box-shadow,background-color,opacity] duration-(--duration-fast) ease-(--ease-standard) has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 md:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-input hover:border-foreground/20 has-[input:focus]:border-foreground/40 has-[input[readonly]]:bg-muted/50 has-[input[readonly]]:hover:border-input has-[input[aria-invalid=true]]:border-destructive has-[input:disabled]:hover:border-input dark:has-[input[aria-invalid=true]]:border-destructive/50",
        filled:
          "border-transparent bg-muted hover:bg-[color-mix(in_oklab,var(--foreground)_5%,var(--muted))] has-[input:focus]:bg-[color-mix(in_oklab,var(--foreground)_8%,var(--muted))] has-[input[readonly]]:bg-muted/50 has-[input[readonly]]:hover:bg-muted/50 has-[input[aria-invalid=true]]:border-destructive/50 has-[input[aria-invalid=true]]:bg-destructive/10 has-[input:disabled]:hover:bg-muted dark:has-[input[aria-invalid=true]]:border-destructive/40 dark:has-[input[aria-invalid=true]]:bg-destructive/15",
      },
      size: {
        sm: "h-7 gap-1.5 rounded-xs pl-2 pr-1 md:text-[0.8rem]",
        default: "h-8 gap-2 pl-2.5 pr-1",
        lg: "h-9 gap-2 pl-3 pr-1",
      },
      pill: {
        true: "rounded-full",
        false: "",
      },
    },
    compoundVariants: [
      { pill: true, size: "sm", className: "pl-3 pr-1" },
      { pill: true, size: "default", className: "pl-3.5 pr-1" },
      { pill: true, size: "lg", className: "pl-4 pr-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      pill: false,
    },
  },
)

const TOGGLE_SIZE_CLASSES = {
  sm: "size-5 rounded-xs",
  default: "size-6 rounded-xs",
  lg: "size-7 rounded-sm",
} as const

type PasswordInputProps = Omit<
  InputPrimitive.Props,
  "size" | "className" | "type"
> &
  VariantProps<typeof passwordInputVariants> & {
    className?: string
    ref?: React.Ref<HTMLInputElement>
    /** Icon or text before the value. */
    start?: React.ReactNode
    /** Sets aria-invalid. Form fields pass this from the schema. */
    invalid?: boolean
    /** Visible label above the field, linked to the input. */
    label?: React.ReactNode
    /** Quieter text beside the label, such as "Optional" or "Required". */
    labelAside?: React.ReactNode
    /** Right-aligned muted hint in the label row, such as "Changed 3 months ago". */
    helperText?: React.ReactNode
    /** Controlled visibility state for the password text. */
    visible?: boolean
    /** Initial visibility state when uncontrolled. */
    defaultVisible?: boolean
    /** Called when visibility toggles. */
    onVisibleChange?: (visible: boolean) => void
    /** Optional per-character stagger override in milliseconds. */
    stagger?: number
    /** Optional per-character morph duration override in milliseconds. */
    duration?: number
  }

function PasswordInput({
  className,
  variant = "default",
  size = "default",
  pill = false,
  start,
  invalid,
  label,
  labelAside,
  helperText,
  visible: controlledVisible,
  defaultVisible = false,
  onVisibleChange,
  stagger,
  duration = DEFAULT_DURATION_MS,
  ref,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: PasswordInputProps) {
  const level = useElevatedLevel(INPUT_LIFT)
  const reduceMotion = usePrefersReducedMotion()
  const generatedId = React.useId()
  const inputId = props.id ?? generatedId
  const asideId = labelAside && !label ? `${inputId}-aside` : undefined
  const helperId = helperText ? `${inputId}-helper` : undefined

  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const morphCounterRef = React.useRef(0)
  const morphTimerRef = React.useRef<number | null>(null)
  const pendingSelectionRef = React.useRef<{
    start: number | null
    end: number | null
    direction: HTMLInputElement["selectionDirection"]
    scrollLeft: number
  } | null>(null)

  const isControlledVisible = controlledVisible !== undefined
  const [uncontrolledVisible, setUncontrolledVisible] =
    React.useState(defaultVisible)
  const isVisible = isControlledVisible ? controlledVisible : uncontrolledVisible
  const prevVisibleRef = React.useRef(isVisible)

  const [focusVisible, setFocusVisible] = React.useState(false)
  const [morph, setMorph] = React.useState<MorphRun | null>(null)

  const resolvedSize = size ?? "default"

  React.useEffect(() => {
    ensureFocusModalityListeners()
  }, [])

  const clearTimers = React.useCallback(() => {
    if (morphTimerRef.current !== null) {
      window.clearTimeout(morphTimerRef.current)
      morphTimerRef.current = null
    }
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const cancelMorph = React.useCallback(() => {
    clearTimers()
    setMorph(null)
  }, [clearTimers])

  const triggerTransition = React.useCallback(
    (nextVisible: boolean) => {
      const input = inputRef.current
      if (!input) return

      const currentValue = input.value
      clearTimers()

      if (currentValue.length === 0) {
        setMorph(null)
        return
      }

      if (reduceMotion || queryPrefersReducedMotion()) {
        setMorph(null)
        input.animate?.([{ opacity: 0.4 }, { opacity: 1 }], {
          duration: 120,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        })
        return
      }

      morphCounterRef.current += 1
      const run = measureMorphRun(
        morphCounterRef.current,
        input,
        currentValue,
        nextVisible,
        duration,
        stagger,
      )
      if (!run) {
        setMorph(null)
        return
      }

      setMorph(run)
      morphTimerRef.current = window.setTimeout(() => {
        morphTimerRef.current = null
        setMorph(null)
      }, run.totalMs)
    },
    [clearTimers, duration, reduceMotion, stagger],
  )

  React.useLayoutEffect(() => {
    const prev = prevVisibleRef.current
    if (prev === isVisible) return
    prevVisibleRef.current = isVisible

    const input = inputRef.current
    const saved = pendingSelectionRef.current
    pendingSelectionRef.current = null

    if (input && saved && document.activeElement === input) {
      if (saved.start !== null && saved.end !== null) {
        try {
          input.setSelectionRange(
            saved.start,
            saved.end,
            saved.direction ?? "none",
          )
        } catch {
          // Some input states ignore setSelectionRange.
        }
      }
      input.scrollLeft = saved.scrollLeft
    }

    if (isControlledVisible) {
      triggerTransition(isVisible)
    }
  }, [isVisible, isControlledVisible, triggerTransition])

  const toggleVisibility = React.useCallback(() => {
    if (props.disabled) return
    const input = inputRef.current
    if (input && document.activeElement === input) {
      pendingSelectionRef.current = {
        start: input.selectionStart,
        end: input.selectionEnd,
        direction: input.selectionDirection,
        scrollLeft: input.scrollLeft,
      }
    }

    const nextVisible = !isVisible
    if (!isControlledVisible) {
      triggerTransition(nextVisible)
      setUncontrolledVisible(nextVisible)
    }
    onVisibleChange?.(nextVisible)
  }, [
    isControlledVisible,
    isVisible,
    onVisibleChange,
    props.disabled,
    triggerTransition,
  ])

  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const describedBy =
    [asideId, helperId, ariaDescribedBy].filter(Boolean).join(" ") || undefined

  const isMorphing = morph !== null

  const field = (
    <div
      className={cn(
        passwordInputVariants({ variant, size, pill }),
        variant === "default" && SURFACE_BG[level],
        "data-focus-visible:ring-3 data-focus-visible:ring-ring/50 has-[[aria-invalid=true]]:data-focus-visible:ring-destructive/20",
        className,
      )}
      data-focus-visible={focusVisible || undefined}
      data-morphing={isMorphing || undefined}
      data-pill={pill || undefined}
      data-revealed={isVisible || undefined}
      data-size={resolvedSize}
      data-slot="password-input"
      data-variant={variant}
      onPointerDown={(event) => {
        const target = event.target as HTMLElement
        if (
          target === inputRef.current ||
          target.closest("button, a, [role=button]")
        ) {
          return
        }
        event.preventDefault()
        inputRef.current?.focus({
          focusVisible: false,
        } as FocusOptions & { focusVisible?: boolean })
      }}
    >
      {start ? (
        <span
          className="flex shrink-0 items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
          data-slot="password-input-start"
        >
          {start}
        </span>
      ) : null}

      <div className="relative flex h-full min-w-0 flex-1 items-center overflow-hidden">
        <InputPrimitive
          aria-describedby={describedBy}
          aria-invalid={invalid || ariaInvalid || undefined}
          className={cn(
            "size-full min-w-0 bg-transparent outline-none select-text placeholder:text-muted-foreground disabled:cursor-not-allowed",
            isMorphing &&
              "text-transparent caret-transparent selection:bg-transparent selection:text-transparent",
          )}
          data-slot="password-input-control"
          id={inputId}
          ref={setRef}
          type={isVisible ? "text" : "password"}
          {...props}
          onBlur={(event) => {
            setFocusVisible(false)
            props.onBlur?.(event)
          }}
          onChange={(event) => {
            if (isMorphing) cancelMorph()
            props.onChange?.(event)
          }}
          onFocus={(event) => {
            ensureFocusModalityListeners()
            setFocusVisible(focusModality === "keyboard")
            props.onFocus?.(event)
          }}
        />

        {morph ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden text-foreground select-none"
            data-slot="password-input-morph"
          >
            <div
              className="relative size-full"
              style={
                morph.scrollLeft
                  ? { transform: `translateX(${-morph.scrollLeft}px)` }
                  : undefined
              }
            >
              {morph.glyphs.map((glyph) => (
                <motion.span
                  animate={{ x: glyph.toX }}
                  className="absolute inset-y-0 left-0 flex items-center will-change-transform"
                  initial={{ x: glyph.fromX }}
                  key={`${morph.id}-${glyph.index}`}
                  transition={{
                    duration: morph.durationSec,
                    delay: glyph.delaySec,
                    ease: MORPH_EASE,
                  }}
                >
                  <motion.span
                    animate={{
                      scaleX: 2.05,
                      opacity: 0,
                      filter: "blur(2.5px)",
                    }}
                    className="absolute left-0 whitespace-pre will-change-[transform,opacity,filter]"
                    initial={{ scaleX: 1, opacity: 1, filter: "blur(0px)" }}
                    style={{ transformOrigin: "center center" }}
                    transition={{
                      duration: morph.durationSec * 0.58,
                      delay: glyph.delaySec,
                      ease: MORPH_EASE,
                    }}
                  >
                    {glyph.fromChar}
                  </motion.span>
                  <motion.span
                    animate={{ scaleX: 1, opacity: 1, filter: "blur(0px)" }}
                    className="whitespace-pre will-change-[transform,opacity,filter]"
                    initial={{
                      scaleX: 1.9,
                      opacity: 0,
                      filter: "blur(2.5px)",
                    }}
                    style={{ transformOrigin: "center center" }}
                    transition={{
                      duration: morph.durationSec * 0.82,
                      delay: glyph.delaySec + morph.durationSec * 0.18,
                      ease: MORPH_EASE,
                    }}
                  >
                    {glyph.toChar}
                  </motion.span>
                </motion.span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <button
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        className={cn(
          "relative flex shrink-0 cursor-pointer items-center justify-center text-muted-foreground outline-none transition-[background-color,color,transform] duration-(--duration-fast) ease-(--ease-standard) hover:bg-hover hover:text-foreground active:bg-active focus-visible:bg-hover focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-[0.95]",
          TOGGLE_SIZE_CLASSES[resolvedSize],
        )}
        data-slot="password-input-toggle"
        disabled={props.disabled}
        onClick={toggleVisibility}
        onPointerDown={(event) => {
          // Keep focus and caret position inside the input on pointer clicks.
          if (document.activeElement === inputRef.current) {
            event.preventDefault()
          }
        }}
        type="button"
      >
        <PasswordEyeIcon
          className={resolvedSize === "sm" ? "size-3.5" : "size-4"}
          reduceMotion={reduceMotion}
          visible={isVisible}
        />
      </button>
    </div>
  )

  if (!label && !labelAside && !helperText) return field

  const aside = labelAside ? (
    <span
      className="text-xs font-normal text-muted-foreground"
      data-slot="password-input-label-aside"
      id={asideId}
    >
      {labelAside}
    </span>
  ) : null

  const helper = helperText ? (
    <span
      className="text-xs font-normal text-muted-foreground"
      data-slot="password-input-helper"
      id={helperId}
    >
      {helperText}
    </span>
  ) : null

  return (
    <div
      className="flex w-full flex-col gap-2"
      data-disabled={props.disabled || undefined}
      data-slot="password-input-field"
    >
      <div className="flex items-baseline justify-between gap-2 text-sm leading-none in-data-disabled:opacity-50">
        <div className="flex items-baseline gap-1.5">
          {label ? (
            <label
              className="flex items-baseline gap-1.5 font-medium text-foreground select-none"
              data-slot="password-input-label"
              htmlFor={inputId}
            >
              {label}
              {aside}
            </label>
          ) : (
            aside
          )}
        </div>
        {helper}
      </div>
      {field}
    </div>
  )
}

export { PasswordInput, passwordInputVariants, type PasswordInputProps }
