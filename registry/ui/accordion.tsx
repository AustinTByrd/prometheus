// @prometheus 0.2.0
"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDownIcon, PlusIcon } from "@heroicons/react/16/solid"
import { Elevated, useElevatedLevel } from "@/lib/elevated"
import { surfaceClasses } from "@/lib/surface-classes"
import { SurfaceProvider } from "@/lib/surface-context"
import { cn } from "@/lib/utils"

export type AccordionVariant = "default" | "contained" | "separated"
export type AccordionIndicator = "chevron" | "plus" | "none"

interface AccordionStyleContextValue {
  variant: AccordionVariant
  indicator: AccordionIndicator
}

const AccordionStyleContext = React.createContext<AccordionStyleContextValue>({
  variant: "default",
  indicator: "chevron",
})

export function useAccordionStyle() {
  return React.useContext(AccordionStyleContext)
}

export interface AccordionProps<Value = string>
  extends AccordionPrimitive.Root.Props<Value> {
  /** Visual framing for the accordion items. */
  variant?: AccordionVariant
  /** Disclosure icon shown on each trigger. */
  indicator?: AccordionIndicator
  /**
   * When true, omits the outer Elevated frame in `contained` mode so nested
   * groups can render their own framed cards while sharing one Accordion state.
   */
  grouped?: boolean
}

function Accordion<Value = string>({
  variant = "default",
  indicator = "chevron",
  grouped = false,
  hiddenUntilFound = true,
  className,
  onKeyDown,
  children,
  ...props
}: AccordionProps<Value>) {
  const contextValue = React.useMemo(
    () => ({ variant, indicator }),
    [variant, indicator],
  )

  const handleKeyDown: NonNullable<AccordionProps<Value>["onKeyDown"]> = (
    event,
  ) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    const target = event.target as HTMLElement | null
    if (!target || !target.hasAttribute("data-accordion-trigger")) {
      return
    }

    const root = event.currentTarget
    const triggers = Array.from(
      root.querySelectorAll<HTMLButtonElement>(
        '[data-accordion-trigger]:not(:disabled):not([aria-disabled="true"])',
      ),
    ).filter((el) => el.closest("[data-accordion-root]") === root)

    const current = triggers.indexOf(target as HTMLButtonElement)
    if (current === -1 || triggers.length < 2) return

    let nextIndex: number | null = null
    if (event.key === "ArrowDown") {
      nextIndex = (current + 1) % triggers.length
    } else if (event.key === "ArrowUp") {
      nextIndex = (current - 1 + triggers.length) % triggers.length
    } else if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = triggers.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      triggers[nextIndex]?.focus()
    }
  }

  const root = (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-accordion-root=""
      data-variant={variant}
      hiddenUntilFound={hiddenUntilFound}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex w-full flex-col",
        variant === "separated" && !grouped && "gap-2.5",
        grouped && "gap-8",
        className,
      )}
      {...props}
    >
      {children}
    </AccordionPrimitive.Root>
  )

  return (
    <AccordionStyleContext.Provider value={contextValue}>
      {variant === "contained" && !grouped ? (
        <div className="isolate w-full">
          <Elevated
            className="w-full overflow-hidden"
            offset={2}
            shadowLevel={2}
          >
            {root}
          </Elevated>
        </div>
      ) : (
        root
      )}
    </AccordionStyleContext.Provider>
  )
}

export interface AccordionItemProps extends AccordionPrimitive.Item.Props {
  /** Override the parent Accordion variant for this item. */
  variant?: AccordionVariant
}

function AccordionItem({
  variant: variantProp,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const ctx = useAccordionStyle()
  const variant = variantProp ?? ctx.variant
  const separatedLevel = useElevatedLevel(1)

  if (variant === "separated") {
    return (
      <SurfaceProvider value={separatedLevel}>
        <AccordionPrimitive.Item
          data-slot="accordion-item"
          data-variant={variant}
          className={cn(
            "overflow-hidden rounded-lg transition-colors duration-(--duration-fast) ease-(--ease-standard)",
            surfaceClasses(separatedLevel, 2),
            className,
          )}
          {...props}
        >
          {children}
        </AccordionPrimitive.Item>
      </SurfaceProvider>
    )
  }

  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-variant={variant}
      className={cn(
        variant === "default" && "border-b border-border first:border-t",
        variant === "contained" && "border-b border-border last:border-b-0",
        className,
      )}
      {...props}
    >
      {children}
    </AccordionPrimitive.Item>
  )
}

function AccordionHeader({
  className,
  ...props
}: AccordionPrimitive.Header.Props) {
  return (
    <AccordionPrimitive.Header
      data-slot="accordion-header"
      className={cn("flex", className)}
      {...props}
    />
  )
}

export interface AccordionTriggerProps extends AccordionPrimitive.Trigger.Props {
  /** Override the disclosure indicator for this trigger. */
  indicator?: AccordionIndicator
}

function AccordionTrigger({
  indicator: indicatorProp,
  className,
  children,
  ...props
}: AccordionTriggerProps) {
  const ctx = useAccordionStyle()
  const variant = ctx.variant
  const resolvedIndicator = indicatorProp ?? ctx.indicator

  return (
    <AccordionPrimitive.Trigger
      data-slot="accordion-trigger"
      data-accordion-trigger=""
      className={cn(
        "group/accordion-trigger relative isolate flex w-full flex-1 cursor-pointer items-center justify-between gap-4 text-left text-base font-medium text-foreground outline-none select-none transition-colors duration-(--duration-fast) ease-(--ease-standard) disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && [
          "py-4",
          "before:pointer-events-none before:absolute before:-inset-x-2.5 before:inset-y-1.5 before:-z-10 before:rounded-sm before:bg-hover-light before:opacity-0 before:transition-opacity before:duration-(--duration-fast) before:ease-(--ease-standard) hover:before:opacity-100",
          "focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring",
        ],
        (variant === "contained" || variant === "separated") && [
          "px-5 py-4 hover:bg-hover-light",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        ],
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 text-pretty">{children}</span>
      {resolvedIndicator !== "none" ? (
        <span
          aria-hidden="true"
          data-indicator={resolvedIndicator}
          data-slot="accordion-indicator"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center text-muted-foreground transition-[transform,color] duration-(--duration-standard) ease-(--ease-enter) motion-reduce:transition-none group-hover/accordion-trigger:text-foreground group-data-[panel-open]/accordion-trigger:text-foreground",
            resolvedIndicator === "chevron" &&
              "group-data-[panel-open]/accordion-trigger:rotate-180",
            resolvedIndicator === "plus" &&
              "group-data-[panel-open]/accordion-trigger:rotate-45",
          )}
        >
          {resolvedIndicator === "plus" ? (
            <PlusIcon className="size-4" />
          ) : (
            <ChevronDownIcon className="size-4" />
          )}
        </span>
      ) : null}
    </AccordionPrimitive.Trigger>
  )
}

export interface AccordionPanelProps extends AccordionPrimitive.Panel.Props {
  /** Extra classes for the inner padded content wrapper. */
  contentClassName?: string
}

function AccordionPanel({
  className,
  contentClassName,
  children,
  ...props
}: AccordionPanelProps) {
  const { variant } = useAccordionStyle()

  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-panel"
      className={cn(
        "h-(--accordion-panel-height) overflow-hidden text-sm text-muted-foreground",
        "motion-safe:transition-[height,opacity] motion-safe:duration-(--duration-standard) motion-safe:ease-(--ease-enter)",
        "motion-reduce:transition-none",
        "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        "data-[ending-style]:h-0 data-[ending-style]:opacity-0",
        className,
      )}
      {...props}
    >
      <div
        data-slot="accordion-content"
        className={cn(
          "pt-0.5 pb-4 text-pretty *:[a]:text-foreground *:[a]:underline *:[a]:decoration-foreground/30 *:[a]:underline-offset-3 hover:*:[a]:decoration-foreground *:[code]:rounded-xs *:[code]:bg-muted *:[code]:px-1.5 *:[code]:py-0.5 *:[code]:font-mono *:[code]:text-xs *:[code]:text-foreground",
          variant === "default" ? "pr-8" : "px-5 pr-12",
          contentClassName,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
}
