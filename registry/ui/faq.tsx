// @prometheus 0.2.0
"use client"

import * as React from "react"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  useAccordionStyle,
  type AccordionIndicator,
  type AccordionItemProps,
  type AccordionPanelProps,
  type AccordionProps,
  type AccordionVariant,
} from "@/components/ui/accordion"
import { Tabs, TabsItem, type TabsIcon, type TabsSize } from "@/components/ui/tabs"
import { Elevated } from "@/lib/elevated"
import { cn } from "@/lib/utils"

export type FaqLayout = "stacked" | "split"
export type FaqAlign = "start" | "center"

interface FaqLayoutContextValue {
  layout: FaqLayout
  align: FaqAlign
}

const FaqLayoutContext = React.createContext<FaqLayoutContextValue>({
  layout: "stacked",
  align: "start",
})

function useFaqLayout() {
  return React.useContext(FaqLayoutContext)
}

export interface FaqProps extends React.ComponentProps<"section"> {
  /** Header stacked above the questions, or pinned beside them in a split grid. */
  layout?: FaqLayout
  /** Alignment for the header in stacked layout. */
  align?: FaqAlign
}

function Faq({
  layout = "stacked",
  align = "start",
  className,
  children,
  ...props
}: FaqProps) {
  const contextValue = React.useMemo(() => ({ layout, align }), [layout, align])

  return (
    <FaqLayoutContext.Provider value={contextValue}>
      <section
        data-slot="faq"
        data-layout={layout}
        data-align={align}
        className={cn(
          "@container/faq w-full",
          layout === "stacked" && "flex flex-col gap-8",
          layout === "split" &&
            "grid grid-cols-1 gap-8 @2xl/faq:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] @2xl/faq:items-start @2xl/faq:gap-12",
          className,
        )}
        {...props}
      >
        {children}
      </section>
    </FaqLayoutContext.Provider>
  )
}

function FaqHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { layout, align } = useFaqLayout()

  return (
    <div
      data-slot="faq-header"
      className={cn(
        "flex flex-col gap-3",
        layout === "stacked" &&
          align === "center" &&
          "mx-auto items-center text-center",
        layout === "split" && "@2xl/faq:sticky @2xl/faq:top-8",
        className,
      )}
      {...props}
    />
  )
}

function FaqEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="faq-eyebrow"
      className={cn("text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

export interface FaqTitleProps extends React.ComponentProps<"h2"> {
  /** Heading level to fit the surrounding document outline. */
  as?: "h1" | "h2" | "h3"
}

function FaqTitle({
  as: Tag = "h2",
  className,
  ...props
}: FaqTitleProps) {
  return (
    <Tag
      data-slot="faq-title"
      className={cn(
        "font-display text-3xl text-foreground text-balance",
        className,
      )}
      {...props}
    />
  )
}

function FaqDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="faq-description"
      className={cn(
        "max-w-prose text-base text-muted-foreground text-pretty",
        className,
      )}
      {...props}
    />
  )
}

export interface FaqCategoryOption {
  value: string
  label: string
  icon?: TabsIcon
}

export interface FaqCategoriesProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Category tabs rendered using Prometheus Tabs. */
  categories: readonly FaqCategoryOption[]
  /** Currently selected category value. */
  value: string
  /** Called when the active category changes. */
  onValueChange: (value: string) => void
  /** Control height, matching Tabs / Button sizes. */
  size?: TabsSize
  /** Optional prefix for ARIA tab/panel IDs. */
  idPrefix?: string
}

function FaqCategories({
  categories,
  value,
  onValueChange,
  size = "sm",
  idPrefix,
  className,
  ...props
}: FaqCategoriesProps) {
  const selectedIndex = Math.max(
    0,
    categories.findIndex((category) => category.value === value),
  )

  return (
    <div data-slot="faq-categories" className={cn("flex", className)}>
      <Tabs
        idPrefix={idPrefix}
        selectedIndex={selectedIndex}
        onSelect={(index) => {
          const next = categories[index]
          if (next) onValueChange(next.value)
        }}
        size={size}
        {...props}
      >
        {categories.map((category, index) => (
          <TabsItem
            key={category.value}
            index={index}
            icon={category.icon}
            label={category.label}
          />
        ))}
      </Tabs>
    </div>
  )
}

export type FaqListProps<Value = string> = AccordionProps<Value>

function FaqList<Value = string>({
  hiddenUntilFound = true,
  grouped,
  className,
  children,
  ...props
}: FaqListProps<Value>) {
  const hasGroups =
    grouped ??
    React.Children.toArray(children).some(
      (child) => React.isValidElement(child) && child.type === FaqGroup,
    )

  return (
    <Accordion
      data-slot="faq-list"
      grouped={hasGroups}
      hiddenUntilFound={hiddenUntilFound}
      className={cn("min-w-0", className)}
      {...props}
    >
      {children}
    </Accordion>
  )
}

export interface FaqGroupProps extends React.ComponentProps<"div"> {
  /** Category heading rendered above this group of questions. */
  label: React.ReactNode
  /** Optional supporting line under the category heading. */
  description?: React.ReactNode
}

function FaqGroup({
  label,
  description,
  className,
  children,
  ...props
}: FaqGroupProps) {
  const { variant } = useAccordionStyle()
  const labelId = React.useId()

  const items = (
    <div
      data-slot="faq-group-items"
      className={cn(
        "flex w-full flex-col",
        variant === "separated" && "gap-2.5",
      )}
    >
      {children}
    </div>
  )

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      data-slot="faq-group"
      className={cn("flex w-full flex-col gap-3", className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <p
          id={labelId}
          data-slot="faq-group-label"
          className="text-sm font-medium text-muted-foreground"
        >
          {label}
        </p>
        {description ? (
          <p className="text-xs text-muted-foreground/80 text-pretty">
            {description}
          </p>
        ) : null}
      </div>
      {variant === "contained" ? (
        <div className="isolate w-full">
          <Elevated
            className="w-full overflow-hidden"
            offset={2}
            shadowLevel={2}
          >
            {items}
          </Elevated>
        </div>
      ) : (
        items
      )}
    </div>
  )
}

export interface FaqItemProps extends AccordionItemProps {
  /** Shorthand question text. Omit when composing FaqQuestion + FaqAnswer as children. */
  question?: React.ReactNode
  /** Shorthand answer content. Omit when composing FaqQuestion + FaqAnswer as children. */
  answer?: React.ReactNode
  /** Heading element used for the shorthand question. */
  headingAs?: "h2" | "h3" | "h4"
  /** Override the disclosure indicator for this item. */
  indicator?: AccordionIndicator
}

function FaqItem({
  question,
  answer,
  headingAs = "h3",
  indicator,
  children,
  ...props
}: FaqItemProps) {
  return (
    <AccordionItem data-slot="faq-item" {...props}>
      {children ?? (
        <>
          <FaqQuestion headingAs={headingAs} indicator={indicator}>
            {question}
          </FaqQuestion>
          <FaqAnswer>{answer}</FaqAnswer>
        </>
      )}
    </AccordionItem>
  )
}

export interface FaqQuestionProps
  extends React.ComponentProps<typeof AccordionTrigger> {
  /** Heading level for the question row. Defaults to h3. */
  headingAs?: "h2" | "h3" | "h4"
}

function FaqQuestion({
  headingAs = "h3",
  children,
  className,
  ...props
}: FaqQuestionProps) {
  const headerRender =
    headingAs === "h2" ? <h2 /> : headingAs === "h4" ? <h4 /> : undefined

  return (
    <AccordionHeader data-slot="faq-question-header" render={headerRender}>
      <AccordionTrigger
        data-slot="faq-question"
        className={className}
        {...props}
      >
        {children}
      </AccordionTrigger>
    </AccordionHeader>
  )
}

export type FaqAnswerProps = AccordionPanelProps

function FaqAnswer({ className, ...props }: FaqAnswerProps) {
  return (
    <AccordionPanel data-slot="faq-answer" className={className} {...props} />
  )
}

function FaqFooter({ className, ...props }: React.ComponentProps<"div">) {
  const { layout, align } = useFaqLayout()

  return (
    <div
      data-slot="faq-footer"
      className={cn(
        "flex flex-wrap items-center gap-3 text-sm text-muted-foreground",
        layout === "stacked" && align === "center" && "justify-center",
        className,
      )}
      {...props}
    />
  )
}

export {
  Faq,
  FaqAnswer,
  FaqCategories,
  FaqDescription,
  FaqEyebrow,
  FaqFooter,
  FaqGroup,
  FaqHeader,
  FaqItem,
  FaqList,
  FaqQuestion,
  FaqTitle,
}
export type { AccordionIndicator as FaqIndicator, AccordionVariant as FaqVariant }
