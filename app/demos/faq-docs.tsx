"use client"

import * as React from "react"
import Link from "next/link"
import { MagnifyingGlassIcon } from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import type {
  AccordionIndicator,
  AccordionVariant,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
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
  type FaqLayout,
} from "@/components/ui/faq"

const CORE_FAQS = [
  {
    value: "install",
    question: "How do I install a single Prometheus component?",
    answer:
      "Run npx shadcn@latest add AustinTByrd/prometheus/faq (or any component slug). Each registry item pulls in only its semantic theme tokens and direct dependencies, so you never have to copy this site's globals.css.",
  },
  {
    value: "find-in-page",
    question: "Why does browser ⌘F work inside collapsed answers?",
    answer:
      "FaqList enables hiddenUntilFound by default. Closed answers remain in the document with hidden=\"until-found\" instead of unmounting, so browser find-in-page locates matching words and automatically expands the item via beforematch.",
  },
  {
    value: "customization",
    question: "Can I compose custom markup inside an answer?",
    answer:
      "Yes. Pass question and answer props for quick string content, or compose FaqQuestion and FaqAnswer children directly when an answer needs inline links, code blocks, lists, or actions.",
  },
  {
    value: "reduced-motion",
    question: "What happens when a reader prefers reduced motion?",
    answer:
      "Height and indicator transitions turn off under prefers-reduced-motion: reduce. Panels open and close immediately without animation lag while preserving full keyboard and screen-reader announcements.",
  },
] as const

type CategoryKey = "general" | "theming" | "accessibility"

const CATEGORIZED_FAQS: Record<
  CategoryKey,
  {
    label: string
    items: readonly { value: string; question: string; answer: string }[]
  }
> = {
  general: {
    label: "General",
    items: [
      {
        value: "cat-install",
        question: "Does Prometheus require a separate runtime package?",
        answer:
          "No. Components install as source files directly into your repository via the shadcn CLI, backed by @base-ui/react primitives and standard Tailwind v4 utilities.",
      },
      {
        value: "cat-multi",
        question: "Should an FAQ use single or multiple expansion?",
        answer:
          "Single expansion keeps short marketing sections compact and predictable. Enable multiple when readers compare technical answers side by side or scan long policy lists.",
      },
    ],
  },
  theming: {
    label: "Theming",
    items: [
      {
        value: "cat-surfaces",
        question: "How do contained and separated variants lift in dark mode?",
        answer:
          "Both variants read Prometheus's elevation context (Elevated and useElevatedLevel), stepping surface lightness and hairline contrast automatically across light and dark themes.",
      },
      {
        value: "cat-tokens",
        question: "Can I adapt colors to my own design tokens?",
        answer:
          "Every class uses semantic tokens such as bg-background, text-foreground, text-muted-foreground, border-border, and bg-hover. Updating your CSS variables re-themes every FAQ block with zero overrides.",
      },
    ],
  },
  accessibility: {
    label: "Accessibility",
    items: [
      {
        value: "cat-keyboard",
        question: "Which keyboard controls are supported?",
        answer:
          "Tab and Shift+Tab move through triggers in document order, Enter and Space toggle the focused question, and Arrow Down, Arrow Up, Home, and End jump between triggers within the same list.",
      },
      {
        value: "cat-headings",
        question: "How do heading levels stay valid inside my page outline?",
        answer:
          "FaqQuestion defaults to an h3 inside Base UI's Accordion.Header and exposes headingAs (\"h2\" | \"h3\" | \"h4\") so the document outline always matches your page hierarchy.",
      },
    ],
  },
}

const CATEGORY_LIST = [
  { value: "general", label: "General" },
  { value: "theming", label: "Theming" },
  { value: "accessibility", label: "Accessibility" },
] as const

const LAYOUTS: { value: FaqLayout; label: string }[] = [
  { value: "stacked", label: "stacked" },
  { value: "split", label: "split" },
]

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
]

export function FaqPlaygroundDemo() {
  const [layout, setLayout] = React.useState<FaqLayout>("stacked")
  const [variant, setVariant] = React.useState<AccordionVariant>("contained")
  const [mode, setMode] = React.useState<"single" | "multiple">("single")
  const [indicator, setIndicator] =
    React.useState<AccordionIndicator>("chevron")

  const multiple = mode === "multiple"

  const faqProps = layout === "stacked" ? "" : ` layout="${layout}"`
  const listProps = [
    variant !== "default" ? `variant="${variant}"` : null,
    multiple ? "multiple" : null,
    indicator !== "chevron" ? `indicator="${indicator}"` : null,
    `defaultValue={["install"]}`,
  ]
    .filter(Boolean)
    .join(" ")

  const code = `import {
  Faq,
  FaqDescription,
  FaqEyebrow,
  FaqFooter,
  FaqHeader,
  FaqItem,
  FaqList,
  FaqTitle,
} from "@/components/ui/faq"

<Faq${faqProps}>
  <FaqHeader>
    <FaqEyebrow>FAQ</FaqEyebrow>
    <FaqTitle>Frequently asked questions</FaqTitle>
    <FaqDescription>
      Answers on installing components, portable tokens, and find-in-page behavior.
    </FaqDescription>
  </FaqHeader>

  <FaqList ${listProps}>
    <FaqItem
      value="install"
      question="How do I install a single Prometheus component?"
      answer="Run npx shadcn@latest add AustinTByrd/prometheus/faq..."
    />
  </FaqList>

  <FaqFooter>
    Still have a question? Explore the Accordion primitive docs.
  </FaqFooter>
</Faq>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="items-stretch justify-stretch p-6 sm:p-8">
        <Faq className="mx-auto w-full max-w-4xl" layout={layout}>
          <FaqHeader>
            <FaqEyebrow>FAQ</FaqEyebrow>
            <FaqTitle>Frequently asked questions</FaqTitle>
            <FaqDescription>
              How Prometheus components install, adapt to your theme tokens, and
              keep collapsed answers searchable with ⌘F.
            </FaqDescription>
          </FaqHeader>

          <FaqList
            key={mode}
            defaultValue={["install"]}
            indicator={indicator}
            multiple={multiple}
            variant={variant}
          >
            {CORE_FAQS.map((item) => (
              <FaqItem
                answer={item.answer}
                key={item.value}
                question={item.question}
                value={item.value}
              />
            ))}
          </FaqList>

          <FaqFooter>
            <span>
              Built on Base UI{" "}
              <Link
                className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                href="/component/accordion"
              >
                Accordion
              </Link>{" "}
              with{" "}
              <code className="font-mono text-xs text-foreground">
                hidden=&quot;until-found&quot;
              </code>{" "}
              enabled by default.
            </span>
          </FaqFooter>
        </Faq>
      </PlaygroundStage>
      <PlaygroundRow className="flex-wrap">
        <PlaygroundOptions
          className="w-auto"
          label="Layout"
          onValueChange={setLayout}
          options={LAYOUTS}
          value={layout}
        />
        <PlaygroundOptions
          className="w-auto"
          label="Variant"
          onValueChange={setVariant}
          options={VARIANTS}
          value={variant}
        />
        <PlaygroundOptions
          className="w-auto"
          label="Expand"
          onValueChange={setMode}
          options={MODES}
          value={mode}
        />
        <PlaygroundOptions
          className="w-auto"
          label="Indicator"
          onValueChange={setIndicator}
          options={INDICATORS}
          value={indicator}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

type CategoryStyle = "tabs" | "groups"

const CATEGORY_STYLES: { value: CategoryStyle; label: string }[] = [
  { value: "tabs", label: "Category tabs" },
  { value: "groups", label: "Grouped sections" },
]

export function FaqCategoriesDemo() {
  const [style, setStyle] = React.useState<CategoryStyle>("tabs")
  const [activeCategory, setActiveCategory] =
    React.useState<CategoryKey>("general")

  const currentItems = CATEGORIZED_FAQS[activeCategory].items

  const code =
    style === "tabs"
      ? `<Faq>
  <FaqHeader>
    <FaqTitle>Common questions</FaqTitle>
    <FaqCategories
      categories={[
        { value: "general", label: "General" },
        { value: "theming", label: "Theming" },
        { value: "accessibility", label: "Accessibility" },
      ]}
      value={category}
      onValueChange={setCategory}
    />
  </FaqHeader>
  <FaqList key={category} defaultValue={[items[0].value]}>
    {items.map((item) => (
      <FaqItem key={item.value} {...item} />
    ))}
  </FaqList>
</Faq>`
      : `<Faq layout="split">
  <FaqHeader>
    <FaqTitle>Common questions</FaqTitle>
    <FaqDescription>
      All sections stay in the DOM so ⌘F finds answers across every topic.
    </FaqDescription>
  </FaqHeader>
  <FaqList variant="contained" multiple defaultValue={["cat-install"]}>
    <FaqGroup label="General">...</FaqGroup>
    <FaqGroup label="Theming">...</FaqGroup>
    <FaqGroup label="Accessibility">...</FaqGroup>
  </FaqList>
</Faq>`

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="items-stretch justify-stretch p-6 sm:p-8">
        {style === "tabs" ? (
          <Faq className="mx-auto w-full max-w-2xl">
            <FaqHeader>
              <FaqTitle>Browse by topic</FaqTitle>
              <FaqDescription>
                Filter a long FAQ into focused sets using Prometheus pill tabs.
              </FaqDescription>
              <FaqCategories
                categories={CATEGORY_LIST}
                className="pt-2"
                idPrefix="faq-demo-categories"
                onValueChange={(id) => setActiveCategory(id as CategoryKey)}
                value={activeCategory}
              />
            </FaqHeader>
            <FaqList
              key={activeCategory}
              defaultValue={[currentItems[0].value]}
              variant="default"
            >
              {currentItems.map((item) => (
                <FaqItem
                  answer={item.answer}
                  key={item.value}
                  question={item.question}
                  value={item.value}
                />
              ))}
            </FaqList>
          </Faq>
        ) : (
          <Faq className="mx-auto w-full max-w-4xl" layout="split">
            <FaqHeader>
              <FaqEyebrow>Topics</FaqEyebrow>
              <FaqTitle>All categories</FaqTitle>
              <FaqDescription>
                Use <code>FaqGroup</code> when every category should remain
                discoverable via browser ⌘F on the same page.
              </FaqDescription>
            </FaqHeader>
            <FaqList
              defaultValue={["cat-install"]}
              multiple
              variant="contained"
            >
              {(Object.keys(CATEGORIZED_FAQS) as CategoryKey[]).map((key) => {
                const group = CATEGORIZED_FAQS[key]
                return (
                  <FaqGroup key={key} label={group.label}>
                    {group.items.map((item) => (
                      <FaqItem
                        answer={item.answer}
                        key={item.value}
                        question={item.question}
                        value={item.value}
                      />
                    ))}
                  </FaqGroup>
                )
              })}
            </FaqList>
          </Faq>
        )}
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Pattern"
          onValueChange={setStyle}
          options={CATEGORY_STYLES}
          value={style}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function FaqComposableDemo() {
  const [openValues, setOpenValues] = React.useState<string[]>([])
  const answerPanelRef = React.useRef<HTMLDivElement | null>(null)

  const triggerFindMatch = () => {
    answerPanelRef.current?.dispatchEvent(
      new Event("beforematch", { bubbles: true }),
    )
  }

  return (
    <PlaygroundFigure
      code={`<FaqList value={openValues} onValueChange={setOpenValues} variant="separated">
  <FaqItem value="beforematch">
    <FaqQuestion>How does hidden="until-found" open a closed answer?</FaqQuestion>
    <FaqAnswer>
      <p>The browser fires a <code>beforematch</code> event on the panel...</p>
    </FaqAnswer>
  </FaqItem>
</FaqList>`}
    >
      <PlaygroundStage className="flex-col items-stretch gap-4 p-6 sm:p-8">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Search this page for <code>beforematch</code> or simulate a
              browser find match on the collapsed answer below.
            </p>
            <div className="flex items-center gap-2">
              <Button onClick={triggerFindMatch} size="sm" type="button">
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

          <FaqList
            onValueChange={setOpenValues}
            value={openValues}
            variant="separated"
          >
            <FaqItem value="beforematch">
              <FaqQuestion>
                How does hidden=&quot;until-found&quot; open a closed answer?
              </FaqQuestion>
              <FaqAnswer ref={answerPanelRef}>
                <div className="flex flex-col gap-2">
                  <p>
                    Instead of unmounting closed answers, <code>FaqAnswer</code>{" "}
                    sets the native HTML{" "}
                    <code>hidden=&quot;until-found&quot;</code> attribute. When
                    a reader searches with <kbd className="font-mono">⌘F</kbd>,
                    the browser fires <code>beforematch</code> on the matching
                    panel and Base UI opens it immediately with zero transition
                    delay.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tip: prefer <code>FaqGroup</code> over tabbed filtering if
                    you want every category to stay searchable on the page at
                    once.
                  </p>
                </div>
              </FaqAnswer>
            </FaqItem>
          </FaqList>
        </div>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}
