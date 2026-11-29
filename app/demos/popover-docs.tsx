"use client"

import * as React from "react"
import {
  ArchiveBoxIcon,
  ArrowUpRightIcon,
  BoltIcon,
  BookOpenIcon,
  CheckIcon,
  CircleStackIcon,
  ClipboardDocumentCheckIcon,
  ClipboardIcon,
  DocumentTextIcon,
  FolderIcon,
  FunnelIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  QueueListIcon,
  SparklesIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverSourceChip,
  PopoverTitle,
  PopoverTrigger,
  PopoverViewport,
  createPopoverHandle,
} from "@/components/ui/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Elevated } from "@/lib/elevated"

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"

const SIDE_OPTIONS = [
  { value: "top" as const, label: "Top" },
  { value: "right" as const, label: "Right" },
  { value: "bottom" as const, label: "Bottom" },
  { value: "left" as const, label: "Left" },
]

const ALIGN_OPTIONS = [
  { value: "start" as const, label: "Start" },
  { value: "center" as const, label: "Center" },
  { value: "end" as const, label: "End" },
]

const ARROW_OPTIONS = [
  { value: "yes" as const, label: "Arrow" },
  { value: "no" as const, label: "No arrow" },
]

const TRIGGER_MODE_OPTIONS = [
  { value: "hover" as const, label: "Hover + click" },
  { value: "click" as const, label: "Click only" },
]

type BindingOption = {
  id: string
  name: string
  kind: string
  description: string
  icon: React.ComponentType<React.ComponentProps<"svg">>
}

const BINDING_OPTIONS: BindingOption[] = [
  {
    id: "kv-cache",
    name: "CACHE",
    kind: "KV namespace",
    description: "Low-latency edge key-value reads",
    icon: BoltIcon,
  },
  {
    id: "d1-ledger",
    name: "LEDGER",
    kind: "D1 database",
    description: "Serverless SQLite with branch replicas",
    icon: CircleStackIcon,
  },
  {
    id: "r2-assets",
    name: "ASSETS",
    kind: "R2 bucket",
    description: "Zero-egress object storage for uploads",
    icon: FolderIcon,
  },
  {
    id: "q-jobs",
    name: "INGEST_Q",
    kind: "Queue",
    description: "Buffered background job delivery",
    icon: QueueListIcon,
  },
  {
    id: "ai-index",
    name: "DOCS_VEC",
    kind: "Vectorize",
    description: "Semantic retrieval over indexed chunks",
    icon: SparklesIcon,
  },
]

const actionPanelCode = `<Popover>
  <PopoverTrigger render={<Button size="sm" variant="outlined" />}>
    <PlusIcon />
    Add binding
  </PopoverTrigger>
  <PopoverContent align="start">
    <PopoverHeader>
      <PopoverTitle>Attach binding</PopoverTitle>
      <PopoverDescription>
        Search resources without leaving the current view.
      </PopoverDescription>
    </PopoverHeader>
    <Input size="sm" placeholder="Filter bindings..." start={<MagnifyingGlassIcon />} />
    {/* Interactive resource list */}
    <PopoverFooter>
      <PopoverClose render={<Button size="xs" variant="ghost" />}>
        Done
      </PopoverClose>
    </PopoverFooter>
  </PopoverContent>
</Popover>`

export function PopoverActionPanelDemo() {
  const [selected, setSelected] = React.useState<string[]>([
    "kv-cache",
    "d1-ledger",
  ])
  const [query, setQuery] = React.useState("")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return BINDING_OPTIONS
    return BINDING_OPTIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    )
  }, [query])

  const toggleBinding = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  return (
    <PlaygroundFigure code={actionPanelCode}>
      <PlaygroundStage className="flex-col items-stretch gap-4 py-8">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">
                Worker bindings
              </span>
              <span className="text-xs text-muted-foreground">
                Anchored picker instead of a multi-step modal dialog
              </span>
            </div>
            <Popover
              onOpenChange={(open) => {
                if (!open) setQuery("")
              }}
            >
              <PopoverTrigger render={<Button size="sm" variant="outlined" />}>
                <PlusIcon />
                Add binding
              </PopoverTrigger>
              <PopoverContent align="end" side="bottom">
                <PopoverHeader>
                  <PopoverTitle>Attach binding</PopoverTitle>
                  <PopoverDescription>
                    Toggle resources on this Worker in place.
                  </PopoverDescription>
                </PopoverHeader>
                <div className="mt-2.5 flex flex-col gap-2">
                  <Input
                    aria-label="Filter bindings"
                    clearable
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Filter bindings..."
                    size="sm"
                    start={<MagnifyingGlassIcon className="text-muted-foreground" />}
                    value={query}
                  />
                  <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto">
                    {filtered.length === 0 ? (
                      <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                        No matching bindings.
                      </p>
                    ) : (
                      filtered.map((item) => {
                        const Icon = item.icon
                        const active = selected.includes(item.id)
                        return (
                          <button
                            className="flex w-full cursor-pointer items-start gap-2.5 rounded-sm px-2 py-1.5 text-left transition-colors duration-(--duration-fast) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            key={item.id}
                            onClick={() => toggleBinding(item.id)}
                            type="button"
                          >
                            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                                <span className="font-mono">{item.name}</span>
                                <span className="font-normal text-muted-foreground">
                                  {item.kind}
                                </span>
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {item.description}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-foreground"
                            >
                              {active ? <CheckIcon className="size-3.5" /> : null}
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
                <PopoverFooter>
                  <span className="text-xs text-muted-foreground">
                    {selected.length} attached
                  </span>
                  <PopoverClose render={<Button size="xs" variant="ghost" />}>
                    Done
                  </PopoverClose>
                </PopoverFooter>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background/60 px-3 py-2">
            {selected.length === 0 ? (
              <span className="text-xs text-muted-foreground">
                No bindings attached yet.
              </span>
            ) : (
              selected.map((id) => {
                const item = BINDING_OPTIONS.find((option) => option.id === id)
                if (!item) return null
                const Icon = item.icon
                return (
                  <Badge className="pr-1" key={item.id} size="lg">
                    <Icon />
                    <span className="font-mono text-xs text-foreground">
                      {item.name}
                    </span>
                    <button
                      aria-label={`Remove ${item.name}`}
                      className="ml-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
                      onClick={() => toggleBinding(item.id)}
                      type="button"
                    >
                      <XMarkIcon className="size-3" />
                    </button>
                  </Badge>
                )
              })
            )}
          </div>
        </div>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}

type SourceCitation = {
  id: string
  index: number
  domain: string
  tag: string
  tagColor: "blue" | "sage" | "amber"
  title: string
  excerpt: string
  updated: string
  href: string
}

const SOURCE_CITATIONS: SourceCitation[] = [
  {
    id: "base-ui-popover",
    index: 1,
    domain: "base-ui.com",
    tag: "Primitive",
    tagColor: "blue",
    title: "Popover — openOnHover and detached handles",
    excerpt:
      "A single popover root can coordinate multiple triggers via createHandle(), keeping smooth viewport transitions while allowing users to move the pointer into the card.",
    updated: "Docs · v1.8",
    href: "https://base-ui.com/react/components/popover",
  },
  {
    id: "w3c-apg",
    index: 2,
    domain: "w3.org",
    tag: "W3C APG",
    tagColor: "sage",
    title: "Tooltip Pattern — non-interactive text only",
    excerpt:
      "Tooltips display a short description related to an element and never receive focus. Any floating UI that contains links, buttons, or rich metadata should use a disclosure or popover.",
    updated: "ARIA 1.2",
    href: "https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/",
  },
  {
    id: "prometheus-surfaces",
    index: 3,
    domain: "prometheus.ui",
    tag: "System",
    tagColor: "amber",
    title: "Surface ladder — overlay elevation rules",
    excerpt:
      "Anchored popups lift two steps above their substrate and cast a fixed shadow-surface-3, staying legible whether triggered from page paper, a figure, or inside a dialog.",
    updated: "Tokens · +2",
    href: "#surfaces",
  },
]

const sourceChipCode = `const sourceHandle = createPopoverHandle<SourceCitation>()

<p className="text-sm leading-6">
  Floating previews with links or copy actions belong in a Popover{" "}
  <PopoverSourceChip
    handle={sourceHandle}
    index={1}
    payload={citation}
  >
    base-ui.com
  </PopoverSourceChip>
</p>

<Popover handle={sourceHandle}>
  {({ payload }) => (
    <PopoverContent showArrow variant="preview">
      <PopoverViewport>
        {payload ? (
          <>
            <PopoverHeader>
              <PopoverTitle>{payload.title}</PopoverTitle>
              <PopoverDescription>{payload.excerpt}</PopoverDescription>
            </PopoverHeader>
            <PopoverFooter>
              <Button size="xs" variant="ghost">Copy quote</Button>
              <Button size="xs" variant="link">Open source</Button>
            </PopoverFooter>
          </>
        ) : null}
      </PopoverViewport>
    </PopoverContent>
  )}
</Popover>`

export function PopoverSourceChipDemo() {
  const [sourceHandle] = React.useState(() =>
    createPopoverHandle<SourceCitation>()
  )
  const [triggerMode, setTriggerMode] = React.useState<"hover" | "click">(
    "hover"
  )
  const [arrow, setArrow] = React.useState<"yes" | "no">("yes")
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const openOnHover = triggerMode === "hover"

  const handleCopy = (citation: SourceCitation) => {
    const text = `"${citation.excerpt}" — ${citation.title} (${citation.domain})`
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {})
    }
    setCopiedId(citation.id)
    window.setTimeout(() => {
      setCopiedId((current) => (current === citation.id ? null : current))
    }, 1600)
  }

  return (
    <PlaygroundFigure code={sourceChipCode}>
      <PlaygroundStage className="py-10">
        <div className="mx-auto max-w-lg text-sm leading-7 text-foreground">
          <p>
            Floating previews that carry links, citations, or copy actions
            belong in a Popover rather than a Tooltip{" "}
            <PopoverSourceChip
              handle={sourceHandle}
              index={SOURCE_CITATIONS[0].index}
              openOnHover={openOnHover}
              payload={SOURCE_CITATIONS[0]}
            >
              {SOURCE_CITATIONS[0].domain}
            </PopoverSourceChip>{" "}
            <PopoverSourceChip
              handle={sourceHandle}
              index={SOURCE_CITATIONS[1].index}
              openOnHover={openOnHover}
              payload={SOURCE_CITATIONS[1]}
            >
              {SOURCE_CITATIONS[1].domain}
            </PopoverSourceChip>
            . Hovering a chip previews the excerpt without stealing focus, and
            moving the pointer onto the card keeps it open so the reader can
            copy or follow the source. Every popup also lifts two steps off its
            substrate{" "}
            <PopoverSourceChip
              handle={sourceHandle}
              index={SOURCE_CITATIONS[2].index}
              openOnHover={openOnHover}
              payload={SOURCE_CITATIONS[2]}
            >
              {SOURCE_CITATIONS[2].domain}
            </PopoverSourceChip>
            .
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {openOnHover
              ? "Hover or click any source chip above to inspect, copy, or open the citation."
              : "Click any source chip above to open its citation card."}
          </p>
        </div>

        <Popover handle={sourceHandle}>
          {({ payload }) => (
            <PopoverContent
              align="center"
              showArrow={arrow === "yes"}
              side="top"
              variant="preview"
            >
              <PopoverViewport>
                {payload ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/75">
                        <GlobeAltIcon className="size-3.5 shrink-0" />
                        <span>{payload.domain}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge color={payload.tagColor}>{payload.tag}</Badge>
                        <span className="text-[0.6875rem] text-foreground/70">
                          {payload.updated}
                        </span>
                      </div>
                    </div>
                    <PopoverHeader className="mt-2">
                      <PopoverTitle>{payload.title}</PopoverTitle>
                      <PopoverDescription className="leading-relaxed">
                        {payload.excerpt}
                      </PopoverDescription>
                    </PopoverHeader>
                    <PopoverFooter>
                      <Button
                        className="text-foreground/80"
                        onClick={() => handleCopy(payload)}
                        size="xs"
                        variant="ghost"
                      >
                        {copiedId === payload.id ? (
                          <>
                            <ClipboardDocumentCheckIcon />
                            Copied
                          </>
                        ) : (
                          <>
                            <ClipboardIcon />
                            Copy quote
                          </>
                        )}
                      </Button>
                      <Button
                        nativeButton={false}
                        render={
                          <a
                            href={payload.href}
                            rel={
                              payload.href.startsWith("http")
                                ? "noreferrer"
                                : undefined
                            }
                            target={
                              payload.href.startsWith("http")
                                ? "_blank"
                                : undefined
                            }
                          />
                        }
                        size="xs"
                        variant="link"
                      >
                        Open source
                        <ArrowUpRightIcon />
                      </Button>
                    </PopoverFooter>
                  </>
                ) : null}
              </PopoverViewport>
            </PopoverContent>
          )}
        </Popover>
      </PlaygroundStage>
      <PlaygroundRow className="flex-wrap justify-between">
        <PlaygroundOptions
          label="Trigger"
          onValueChange={setTriggerMode}
          options={TRIGGER_MODE_OPTIONS}
          value={triggerMode}
        />
        <PlaygroundOptions
          label="Arrow"
          onValueChange={setArrow}
          options={ARROW_OPTIONS}
          value={arrow}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

type GuidanceScenarioId = "citation" | "action" | "icon" | "overflow"

type GuidanceScenario = {
  id: GuidanceScenarioId
  label: string
  recommended: "Popover · preview" | "Popover · default" | "Tooltip"
  badgeColor: "blue" | "plum" | "sage"
  headline: string
  reason: string
  wrongChoice: string
  whyNotOther: string
  traits: {
    trigger: string
    focus: string
    interactive: string
    touch: string
  }
}

const GUIDANCE_SCENARIOS: Record<GuidanceScenarioId, GuidanceScenario> = {
  citation: {
    id: "citation",
    label: "AI source chip",
    recommended: "Popover · preview",
    badgeColor: "blue",
    headline: "Inline citation preview with copy & source link",
    reason:
      "Readers need to move the pointer onto the card to read an excerpt, copy a citation, or click the source URL — and tap it on touch screens.",
    wrongChoice: "Why not Tooltip?",
    whyNotOther:
      "A Tooltip disappears as soon as you try to click inside it, never receives keyboard focus, and has no reliable tap trigger on mobile.",
    traits: {
      trigger: "Hover + click",
      focus: "Optional on click",
      interactive: "Links & copy button",
      touch: "Tap to open",
    },
  },
  action: {
    id: "action",
    label: "Quick filter",
    recommended: "Popover · default",
    badgeColor: "plum",
    headline: "Anchored filter, picker, or lightweight form",
    reason:
      "Keeps the user anchored to the trigger with inputs, checkboxes, and apply actions — lighter than a Dialog when context on the page still matters.",
    wrongChoice: "Why not Tooltip?",
    whyNotOther:
      "Tooltips are strictly read-only hints. Putting inputs or checkboxes in a Tooltip breaks screen readers, tab order, and Escape dismissal.",
    traits: {
      trigger: "Click / keyboard",
      focus: "Moves inside",
      interactive: "Inputs & buttons",
      touch: "Tap to toggle",
    },
  },
  icon: {
    id: "icon",
    label: "Icon shortcut",
    recommended: "Tooltip",
    badgeColor: "sage",
    headline: "Icon-only toolbar button name + keybind",
    reason:
      "Names an icon button on hover or keyboard focus without interrupting flow or shifting focus away from the control.",
    wrongChoice: "Why not Popover?",
    whyNotOther:
      "A Popover on a toolbar icon competes with the button's primary click action and adds dismissal friction for a two-word hint.",
    traits: {
      trigger: "Hover + focus",
      focus: "Stays on trigger",
      interactive: "Read-only text",
      touch: "Not required",
    },
  },
  overflow: {
    id: "overflow",
    label: "Truncated text",
    recommended: "Tooltip",
    badgeColor: "sage",
    headline: "Unclipped identifier or exact timestamp",
    reason:
      "Reveals the full non-interactive string on hover without layout shift, leaving click free for selection or navigation.",
    wrongChoice: "Why not Popover?",
    whyNotOther:
      "If the user only needs to glance at a clipped string and never interact inside the popup, Tooltip keeps the surface quiet and instant.",
    traits: {
      trigger: "Hover + focus",
      focus: "Stays on trigger",
      interactive: "Plain string",
      touch: "Fallback inline",
    },
  },
}

const SCENARIO_OPTIONS = [
  { value: "citation" as const, label: "AI source chip" },
  { value: "action" as const, label: "Quick filter" },
  { value: "icon" as const, label: "Icon shortcut" },
  { value: "overflow" as const, label: "Truncated text" },
]

export function PopoverVsTooltipDemo() {
  const [scenarioId, setScenarioId] =
    React.useState<GuidanceScenarioId>("citation")
  const [copiedCitation, setCopiedCitation] = React.useState(false)
  const [statusFilter, setStatusFilter] = React.useState<"all" | "open" | "merged">(
    "open"
  )

  const scenario = GUIDANCE_SCENARIOS[scenarioId]

  return (
    <PlaygroundFigure>
      <PlaygroundStage className="flex-col items-stretch gap-5 px-5 py-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                {scenario.headline}
              </span>
              <Badge color={scenario.badgeColor}>{scenario.recommended}</Badge>
            </div>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              {scenario.reason}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.12fr_0.88fr]">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">
                Interactive example
              </span>
              <span className="text-xs text-muted-foreground">
                {scenarioId === "citation"
                  ? "Hover or click the chip to open the interactive card"
                  : scenarioId === "action"
                    ? "Click to choose a filter without opening a modal"
                    : scenarioId === "icon"
                      ? "Hover or focus the icon button to read its label"
                      : "Hover or focus the badge to read the full ID"}
              </span>
            </div>
            <div className="flex min-h-72 flex-wrap items-start justify-start pt-1">
              {scenarioId === "citation" ? (
                <div className="flex flex-col items-start gap-1.5 text-left text-sm leading-6 text-foreground">
                  <span>Surface overlays lift two steps above parent.</span>
                  <Popover>
                    <PopoverSourceChip index={1}>
                      prometheus.ui
                    </PopoverSourceChip>
                    <PopoverContent
                      align="start"
                      showArrow
                      side="bottom"
                      size="sm"
                      variant="preview"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/75">
                          <BookOpenIcon className="size-3.5" />
                          prometheus.ui/surfaces
                        </span>
                        <Badge color="blue">Source</Badge>
                      </div>
                      <PopoverHeader className="mt-1.5">
                        <PopoverTitle>Overlay lift & shadow</PopoverTitle>
                        <PopoverDescription>
                          Popovers lift +2 steps with fixed shadow-surface-3 so
                          nested cards stay legible.
                        </PopoverDescription>
                      </PopoverHeader>
                      <PopoverFooter>
                        <Button
                          className="text-foreground/80"
                          onClick={() => {
                            setCopiedCitation(true)
                            window.setTimeout(
                              () => setCopiedCitation(false),
                              1500
                            )
                          }}
                          size="xs"
                          variant="ghost"
                        >
                          {copiedCitation ? (
                            <>
                              <CheckIcon />
                              Copied
                            </>
                          ) : (
                            <>
                              <ClipboardIcon />
                              Copy quote
                            </>
                          )}
                        </Button>
                        <Button
                          nativeButton={false}
                          render={<a href="#surfaces" />}
                          size="xs"
                          variant="link"
                        >
                          Jump to section
                          <ArrowUpRightIcon />
                        </Button>
                      </PopoverFooter>
                    </PopoverContent>
                  </Popover>
                </div>
              ) : null}

              {scenarioId === "action" ? (
                <div className="flex w-full items-center justify-center self-center">
                  <Popover>
                    <PopoverTrigger
                      render={<Button size="sm" variant="outlined" />}
                    >
                      <FunnelIcon />
                      Status: {statusFilter}
                    </PopoverTrigger>
                    <PopoverContent align="center" side="bottom" size="sm">
                      <PopoverHeader>
                        <PopoverTitle>Filter status</PopoverTitle>
                      </PopoverHeader>
                      <div className="mt-2 flex flex-col gap-1">
                        {(["all", "open", "merged"] as const).map((option) => (
                          <button
                            className="flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-hover"
                            key={option}
                            onClick={() => setStatusFilter(option)}
                            type="button"
                          >
                            <span className="capitalize">{option}</span>
                            {statusFilter === option ? (
                              <CheckIcon className="size-3.5" />
                            ) : null}
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              ) : null}

              {scenarioId === "icon" ? (
                <div className="flex w-full items-center justify-center self-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            aria-label="Archive conversation"
                            size="icon"
                            variant="outlined"
                          />
                        }
                      >
                        <ArchiveBoxIcon />
                      </TooltipTrigger>
                      <TooltipContent>
                        Archive <kbd data-slot="kbd">E</kbd>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              ) : null}

              {scenarioId === "overflow" ? (
                <div className="flex w-full items-center justify-center self-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <button
                            className="inline-flex max-w-44 cursor-default items-center gap-1.5 rounded-sm border border-border bg-muted/50 px-2.5 py-1 text-xs text-foreground"
                            type="button"
                          />
                        }
                      >
                        <DocumentTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate font-mono">
                          deploy_2026_11_prod_9f4a2c
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        deploy_2026_11_prod_9f4a2c
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">
                {scenario.wrongChoice}
              </span>
              <p className="text-xs leading-relaxed text-foreground">
                {scenario.whyNotOther}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border pt-3 text-xs">
              <div className="flex flex-col gap-0.5">
                <dt className="text-[0.6875rem] text-muted-foreground">
                  Trigger
                </dt>
                <dd className="font-medium text-foreground">
                  {scenario.traits.trigger}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-[0.6875rem] text-muted-foreground">
                  Focus
                </dt>
                <dd className="font-medium text-foreground">
                  {scenario.traits.focus}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-[0.6875rem] text-muted-foreground">
                  Content
                </dt>
                <dd className="font-medium text-foreground">
                  {scenario.traits.interactive}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-[0.6875rem] text-muted-foreground">
                  Touch
                </dt>
                <dd className="font-medium text-foreground">
                  {scenario.traits.touch}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Scenario"
          onValueChange={setScenarioId}
          options={SCENARIO_OPTIONS}
          value={scenarioId}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function PopoverPlacementDemo() {
  const [side, setSide] = React.useState<Side>("bottom")
  const [align, setAlign] = React.useState<Align>("center")
  const [arrow, setArrow] = React.useState<"yes" | "no">("yes")
  const [open, setOpen] = React.useState(false)

  return (
    <PlaygroundFigure>
      <PlaygroundStage className="min-h-56">
        <Popover onOpenChange={setOpen} open={open}>
          <PopoverTrigger render={<Button size="sm" variant="outlined" />}>
            {open ? "Close popover" : "Open popover"}
          </PopoverTrigger>
          <PopoverContent
            align={align}
            initialFocus={false}
            showArrow={arrow === "yes"}
            side={side}
            size="sm"
          >
            <PopoverHeader>
              <PopoverTitle>Anchored popup</PopoverTitle>
              <PopoverDescription>
                Side <span className="font-mono">{side}</span>, align{" "}
                <span className="font-mono">{align}</span>.
              </PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      </PlaygroundStage>
      <PlaygroundRow className="flex-wrap justify-between">
        <PlaygroundOptions
          label="Side"
          onValueChange={(value) => {
            setSide(value)
            setOpen(true)
          }}
          options={SIDE_OPTIONS}
          value={side}
        />
        <PlaygroundOptions
          label="Align"
          onValueChange={(value) => {
            setAlign(value)
            setOpen(true)
          }}
          options={ALIGN_OPTIONS}
          value={align}
        />
        <PlaygroundOptions
          label="Arrow"
          onValueChange={(value) => {
            setArrow(value)
            setOpen(true)
          }}
          options={ARROW_OPTIONS}
          value={arrow}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const SURFACE_CASES = [
  { label: "Figure", offset: 0 },
  { label: "Menu · +2", offset: 2 },
  { label: "Dialog · +4", offset: 4 },
] as const

export function PopoverSurfaceDemo() {
  return (
    <PlaygroundFigure>
      <PlaygroundStage className="gap-4 py-8">
        {SURFACE_CASES.map(({ label, offset }) => (
          <Elevated
            className="flex min-w-44 flex-col items-center gap-3 p-5"
            key={label}
            offset={offset}
          >
            <span className="text-xs text-muted-foreground">{label}</span>
            <Popover>
              <PopoverTrigger render={<Button size="sm" variant="outlined" />}>
                Inspect
              </PopoverTrigger>
              <PopoverContent align="center" side="top" size="sm">
                <PopoverHeader>
                  <PopoverTitle>Lifted +2</PopoverTitle>
                  <PopoverDescription>
                    Reads substrate {label.toLowerCase()} and steps two levels
                    higher.
                  </PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
          </Elevated>
        ))}
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}
