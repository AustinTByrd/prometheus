"use client"

import * as React from "react"
import { MagnifyingGlassIcon } from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  type AccordionIndicator,
  type AccordionVariant,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const ACCORDION_ITEMS = [
  {
    value: "tokens",
    title: "Does each component work without copying globals.css?",
    body: "Yes. Every registry item declares its token dependencies in cssVars and depends on AustinTByrd/prometheus/theme, so hover fills, elevation surfaces, and motion timings resolve on install.",
  },
  {
    value: "find-in-page",
    title: "Can visitors search closed answers with ⌘F?",
    body: "By default, hiddenUntilFound is enabled. Collapsed panels remain in the DOM with hidden=\"until-found\" so browser find-in-page matches text inside them and fires beforematch to open the item automatically.",
  },
  {
    value: "motion",
    title: "How does it behave with prefers-reduced-motion?",
    body: "Panel height and indicator rotation honor motion-reduce:transition-none. When reduced motion is active, Base UI detects the disabled transition and opens or closes the panel immediately.",
  },
] as const

const VARIANTS: { value: AccordionVariant; label: string }[] = [
  { value: "default", label: "default" },
  { value: "contained", label: "contained" },
  { value: "separated", label: "separated" },
]

const MODES: { value: "single" | "multiple"; label: string }[] = [
  { value: "single", label: "single" },
  { value: "multiple", label: "multiple" },
]

const INDICATORS: { value: AccordionIndicator; label: string }[] = [
  { value: "chevron", label: "chevron" },
  { value: "plus", label: "plus" },
  { value: "none", label: "none" },
]

export function AccordionPlaygroundDemo() {
  const [variant, setVariant] = React.useState<AccordionVariant>("default")
  const [mode, setMode] = React.useState<"single" | "multiple">("single")
  const [indicator, setIndicator] =
    React.useState<AccordionIndicator>("chevron")

  const multiple = mode === "multiple"
  const propsList = [
    variant !== "default" ? `variant="${variant}"` : null,
    multiple ? "multiple" : null,
    indicator !== "chevron" ? `indicator="${indicator}"` : null,
    `defaultValue={["tokens"]}`,
  ]
    .filter(Boolean)
    .join(" ")

  const code = `import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"

<Accordion ${propsList}>
  <AccordionItem value="tokens">
    <AccordionHeader>
      <AccordionTrigger>Does each component work without copying globals.css?</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>
      Yes. Every registry item declares its token dependencies...
    </AccordionPanel>
  </AccordionItem>
</Accordion>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="items-stretch justify-stretch">
        <div className="mx-auto w-full max-w-xl">
          <Accordion
            key={mode}
            defaultValue={["tokens"]}
            indicator={indicator}
            multiple={multiple}
            variant={variant}
          >
            {ACCORDION_ITEMS.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionHeader>
                  <AccordionTrigger>{item.title}</AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel>{item.body}</AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Variant"
          onValueChange={setVariant}
          options={VARIANTS}
          value={variant}
        />
        <PlaygroundOptions
          label="Expand"
          onValueChange={setMode}
          options={MODES}
          value={mode}
        />
        <PlaygroundOptions
          label="Indicator"
          onValueChange={setIndicator}
          options={INDICATORS}
          value={indicator}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function AccordionFindInPageDemo() {
  const [openValues, setOpenValues] = React.useState<string[]>([])
  const panelRef = React.useRef<HTMLDivElement | null>(null)

  const simulateBeforeMatch = () => {
    const panel = panelRef.current
    if (!panel) return
    panel.dispatchEvent(new Event("beforematch", { bubbles: true }))
  }

  return (
    <PlaygroundFigure
      code={`// hiddenUntilFound defaults to true
<Accordion>
  <AccordionItem value="squircle">
    <AccordionHeader>
      <AccordionTrigger>How are rounded surfaces drawn?</AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>
      Contained surfaces use Lisse continuous squircle corners...
    </AccordionPanel>
  </AccordionItem>
</Accordion>`}
    >
      <PlaygroundStage className="flex-col items-stretch gap-4">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Closed panels keep <code>hidden=&quot;until-found&quot;</code>.
              Press <kbd className="font-mono">⌘F</kbd> for{" "}
              <code>squircle</code> or trigger <code>beforematch</code>.
            </p>
            <div className="flex items-center gap-2">
              <Button
                onClick={simulateBeforeMatch}
                size="sm"
                type="button"
              >
                <MagnifyingGlassIcon className="size-3.5" />
                Simulate ⌘F match
              </Button>
              {openValues.length > 0 ? (
                <Button
                  onClick={() => setOpenValues([])}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  Collapse
                </Button>
              ) : null}
            </div>
          </div>

          <Accordion
            onValueChange={setOpenValues}
            value={openValues}
            variant="contained"
          >
            <AccordionItem value="squircle">
              <AccordionHeader>
                <AccordionTrigger>
                  How are rounded surfaces drawn?
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel ref={panelRef}>
                Contained surfaces use Lisse continuous squircle corners and
                stepped elevation levels so nested panels lift cleanly in both
                light and dark themes.
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="keyboard">
              <AccordionHeader>
                <AccordionTrigger>
                  Which keyboard shortcuts move between headers?
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                Tab moves through triggers in document order, Enter or Space
                toggles the focused row, and Arrow Up, Arrow Down, Home, and End
                step between enabled triggers within the same accordion.
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </div>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}
