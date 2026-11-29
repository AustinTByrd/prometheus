"use client"

import * as React from "react"
import {
  ArrowTrendingUpIcon,
  BoltIcon,
  CheckCircleIcon,
  ClockIcon,
  CommandLineIcon,
  CubeTransparentIcon,
  SparklesIcon,
  Square2StackIcon,
} from "@heroicons/react/16/solid"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
} from "@/components/site/playground"
import { Avatar, AvatarStack } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardBento,
  CardBentoItem,
  CardContent,
  CardDescription,
  CardFooter,
  CardGrid,
  CardHeader,
  CardMetric,
  CardSplit,
  CardStack,
  CardTitle,
  SurfaceProvider,
  type CardStackDirection,
} from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"

const HISTORY_ITEMS = [
  {
    id: "deck-layout",
    title: "How do I design a stacked deck of cards?",
    body: "Let's start with the layout and structure. Newest items sit at the front while earlier entries recede upward with gentle scale and surface softening.",
    timestamp: "Just now",
    tag: "Layout",
    icon: Square2StackIcon,
  },
  {
    id: "surface-ladder",
    title: "Audit surface tokens for dark mode contrast",
    body: "Each nested panel reads its substrate and climbs cleanly so cards, menus, and popovers never flatten into the surface behind them.",
    timestamp: "12m ago",
    tag: "Surfaces",
    icon: CubeTransparentIcon,
  },
  {
    id: "spring-damping",
    title: "Tune spring damping for deck expansion",
    body: "Critically damped motion keeps height and transform transitions crisp when fanning a stack into a full history list.",
    timestamp: "48m ago",
    tag: "Motion",
    icon: SparklesIcon,
  },
  {
    id: "smooth-corners",
    title: "Align card geometry with Lisse squircles",
    body: "Panel presets match Prometheus radius tokens with squircle smoothing 1, while pills and avatars stay on rounded-full.",
    timestamp: "2h ago",
    tag: "Geometry",
    icon: CommandLineIcon,
  },
  {
    id: "reduced-motion",
    title: "Verify reduced-motion fallback behavior",
    body: "When prefers-reduced-motion is active, spatial travel settles immediately while preserving clear state transitions.",
    timestamp: "Yesterday",
    tag: "A11y",
    icon: CheckCircleIcon,
  },
] as const

const DIRECTION_OPTIONS = [
  { value: "up", label: "up (macOS deck)" },
  { value: "down", label: "down" },
] as const

const DEFAULT_VISIBLE = 4
const DEFAULT_OFFSET = 12
const DEFAULT_SCALE_STEP = 0.05
const DEFAULT_FADE_STEP = 0.2

export function CardStackPlaygroundDemo() {
  const [visibleCount, setVisibleCount] = React.useState(DEFAULT_VISIBLE)
  const [offset, setOffset] = React.useState(DEFAULT_OFFSET)
  const [scaleStep, setScaleStep] = React.useState(DEFAULT_SCALE_STEP)
  const [fadeStep, setFadeStep] = React.useState(DEFAULT_FADE_STEP)
  const [direction, setDirection] = React.useState<CardStackDirection>("up")
  const [expanded, setExpanded] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)

  const customized =
    visibleCount !== DEFAULT_VISIBLE ||
    offset !== DEFAULT_OFFSET ||
    scaleStep !== DEFAULT_SCALE_STEP ||
    fadeStep !== DEFAULT_FADE_STEP ||
    direction !== "up"

  const code = `<CardStack
  controls="bottom"
  direction="${direction}"
  fadeStep={${fadeStep.toFixed(2)}}
  offset={${offset}}
  scaleStep={${scaleStep.toFixed(2)}}
  visibleCount={${visibleCount}}
>
  {history.map((entry) => (
    <Card key={entry.id} shadowLevel={3}>
      <CardHeader>
        <CardTitle>{entry.title}</CardTitle>
        <CardAction>{entry.timestamp}</CardAction>
      </CardHeader>
      <CardContent>{entry.body}</CardContent>
    </Card>
  ))}
</CardStack>`

  return (
    <PlaygroundFigure code={code}>
      <SurfaceProvider value={1}>
        <div className="flex min-h-72 flex-col items-center justify-center bg-surface-1 px-6 py-10">
          <div className="w-full max-w-md">
            <CardStack
              activeIndex={activeIndex}
              controls="bottom"
              direction={direction}
              expanded={expanded}
              fadeStep={fadeStep}
              label="Prompt history deck"
              offset={offset}
              onActiveIndexChange={setActiveIndex}
              onExpandedChange={setExpanded}
              scaleStep={scaleStep}
              visibleCount={visibleCount}
            >
              {HISTORY_ITEMS.map((entry) => {
                const Icon = entry.icon
                return (
                  <Card key={entry.id} shadowLevel={3}>
                    <CardHeader>
                      <CardTitle>{entry.title}</CardTitle>
                      <CardAction>
                        <Icon
                          aria-hidden="true"
                          className="size-4 text-muted-foreground/75"
                        />
                      </CardAction>
                    </CardHeader>
                    <CardContent className="pt-1 text-muted-foreground">
                      {entry.body}
                    </CardContent>
                    <CardFooter className="pt-1">
                      <Badge>{entry.tag}</Badge>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <ClockIcon aria-hidden="true" className="size-3" />
                        {entry.timestamp}
                      </span>
                    </CardFooter>
                  </Card>
                )
              })}
            </CardStack>
          </div>
        </div>
      </SurfaceProvider>

      <div className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
        <Slider
          formatValue={(v) => `${v} cards`}
          label="visibleCount"
          max={5}
          min={2}
          onChange={(v) => setVisibleCount(v as number)}
          step={1}
          value={visibleCount}
        />
        <Slider
          formatValue={(v) => `${v}px`}
          label="offset"
          max={24}
          min={6}
          onChange={(v) => setOffset(v as number)}
          step={1}
          value={offset}
        />
        <Slider
          formatValue={(v) => Number(v).toFixed(2)}
          label="scaleStep"
          max={0.1}
          min={0.02}
          onChange={(v) => setScaleStep(Math.round((v as number) * 100) / 100)}
          step={0.01}
          value={scaleStep}
        />
        <Slider
          formatValue={(v) => Number(v).toFixed(2)}
          label="fadeStep"
          max={0.35}
          min={0}
          onChange={(v) => setFadeStep(Math.round((v as number) * 100) / 100)}
          step={0.01}
          value={fadeStep}
        />
      </div>
      <PlaygroundRow label="direction">
        <PlaygroundOptions
          label="Stack direction"
          onValueChange={setDirection}
          options={DIRECTION_OPTIONS}
          value={direction}
        />
        <Button
          disabled={!customized}
          onClick={() => {
            setVisibleCount(DEFAULT_VISIBLE)
            setOffset(DEFAULT_OFFSET)
            setScaleStep(DEFAULT_SCALE_STEP)
            setFadeStep(DEFAULT_FADE_STEP)
            setDirection("up")
          }}
          size="sm"
          variant="ghost"
        >
          Reset
        </Button>
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const VARIANT_OPTIONS = [
  { value: "elevated", label: "elevated" },
  { value: "outlined", label: "outlined" },
  { value: "subtle", label: "subtle" },
] as const

const SIZE_OPTIONS = [
  { value: "sm", label: "sm" },
  { value: "default", label: "default" },
  { value: "lg", label: "lg" },
] as const

const INTERACTIVE_OPTIONS = [
  { value: "static", label: "static" },
  { value: "interactive", label: "interactive" },
] as const

export function CardVariantsDemo() {
  const [variant, setVariant] = React.useState<
    "elevated" | "outlined" | "subtle"
  >("elevated")
  const [size, setSize] = React.useState<"sm" | "default" | "lg">("default")
  const [mode, setMode] = React.useState<"static" | "interactive">("static")

  const interactive = mode === "interactive"

  const code = `<Card variant="${variant}" size="${size}"${interactive ? " interactive" : ""}>
  <CardHeader>
    <CardTitle>Release notes · v0.2</CardTitle>
    <CardDescription>
      Composable surfaces, smooth corners, and token-native typography.
    </CardDescription>
    <CardAction>
      <Badge color="sage">Published</Badge>
    </CardAction>
  </CardHeader>
  <CardContent>
    Cards lift two steps above their substrate so nested controls stay crisp.
  </CardContent>
  <CardFooter bordered>
    <span>Updated 4m ago</span>
    <Button size="sm">View diff</Button>
  </CardFooter>
</Card>`

  return (
    <PlaygroundFigure code={code}>
      <SurfaceProvider value={1}>
        <div className="flex min-h-56 items-center justify-center bg-surface-1 px-6 py-10">
          <Card
            className="w-full max-w-md"
            interactive={interactive}
            size={size}
            tabIndex={interactive ? 0 : undefined}
            variant={variant}
          >
            <CardHeader>
              <CardTitle>Release notes · v0.2</CardTitle>
              <CardDescription>
                Composable surfaces, smooth corners, and token-native
                typography.
              </CardDescription>
              <CardAction>
                <Badge color="sage">Published</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              Cards lift two steps above their substrate so nested controls,
              badges, and menus always resolve cleanly.
            </CardContent>
            <CardFooter bordered>
              <span>Updated 4m ago</span>
              <Button size="sm">View diff</Button>
            </CardFooter>
          </Card>
        </div>
      </SurfaceProvider>
      <PlaygroundRow label="variant">
        <PlaygroundOptions
          label="Card variant"
          onValueChange={setVariant}
          options={VARIANT_OPTIONS}
          value={variant}
        />
      </PlaygroundRow>
      <PlaygroundRow label="size">
        <PlaygroundOptions
          label="Card size"
          onValueChange={setSize}
          options={SIZE_OPTIONS}
          value={size}
        />
      </PlaygroundRow>
      <PlaygroundRow label="state">
        <PlaygroundOptions
          label="Interaction mode"
          onValueChange={setMode}
          options={INTERACTIVE_OPTIONS}
          value={mode}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function CardBentoDemo() {
  const code = `<CardBento columns={3}>
  <CardBentoItem colSpan={2} rowSpan={2}>
    <Card>
      <CardHeader>
        <CardTitle>Design system rollout</CardTitle>
        <CardDescription>14 packages synced to Prometheus tokens.</CardDescription>
        <CardAction><Badge color="blue">In progress</Badge></CardAction>
      </CardHeader>
      <CardContent>…</CardContent>
      <CardFooter bordered>…</CardFooter>
    </Card>
  </CardBentoItem>
  <CardBentoItem>
    <CardMetric
      delta={<Badge color="sage">+12.4%</Badge>}
      detail="Across 6 workspaces"
      icon={<ArrowTrendingUpIcon />}
      label="Active sessions"
      value="1,284"
    />
  </CardBentoItem>
  <CardBentoItem>
    <CardMetric
      delta={<Badge color="amber">p95</Badge>}
      detail="24h rolling window"
      icon={<BoltIcon />}
      label="Render latency"
      value="18ms"
    />
  </CardBentoItem>
</CardBento>`

  return (
    <PlaygroundFigure code={code}>
      <SurfaceProvider value={1}>
        <div className="bg-surface-1 p-5 sm:p-6">
          <CardBento columns={3}>
            <CardBentoItem colSpan={2} rowSpan={2}>
              <Card>
                <CardHeader>
                  <CardTitle>Design system rollout</CardTitle>
                  <CardDescription>
                    14 packages synced to Prometheus surfaces and smooth
                    corners.
                  </CardDescription>
                  <CardAction>
                    <Badge color="blue">In progress</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <p className="text-sm text-pretty text-muted-foreground">
                    All primitives share one semantic token ladder, so dark mode
                    elevation and hover washes work a la carte without copying
                    global styles.
                  </p>
                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/60 p-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-muted-foreground">
                        Components
                      </span>
                      <span className="text-sm font-medium tabular-nums text-foreground">
                        28 / 30
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-muted-foreground">
                        Contrast
                      </span>
                      <span className="text-sm font-medium tabular-nums text-foreground">
                        7.4:1
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-muted-foreground">
                        Bundle
                      </span>
                      <span className="text-sm font-medium tabular-nums text-foreground">
                        4.2 kB
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter bordered>
                  <AvatarStack label="Rollout reviewers" max={3} size="xs">
                    <Avatar name="Ada Lovelace" />
                    <Avatar name="Grace Hopper" />
                    <Avatar name="Alan Turing" />
                    <Avatar name="Margaret Hamilton" />
                  </AvatarStack>
                  <Button size="sm" variant="outlined">
                    Inspect tokens
                  </Button>
                </CardFooter>
              </Card>
            </CardBentoItem>
            <CardBentoItem>
              <CardMetric
                delta={<Badge color="sage">+12.4%</Badge>}
                detail="Across 6 workspaces"
                icon={<ArrowTrendingUpIcon />}
                label="Active sessions"
                value="1,284"
              />
            </CardBentoItem>
            <CardBentoItem>
              <CardMetric
                delta={<Badge color="amber">p95</Badge>}
                detail="24h rolling window"
                icon={<BoltIcon />}
                label="Render latency"
                value="18ms"
              />
            </CardBentoItem>
          </CardBento>
        </div>
      </SurfaceProvider>
    </PlaygroundFigure>
  )
}

const GRID_COLUMN_OPTIONS = [
  { value: "2", label: "2 columns" },
  { value: "3", label: "3 columns" },
] as const

const GRID_GAP_OPTIONS = [
  { value: "sm", label: "sm" },
  { value: "default", label: "default" },
  { value: "lg", label: "lg" },
] as const

const GRID_CARDS = [
  {
    title: "Surface ladder",
    description: "Automatic depth elevation for nested dialogs, cards, and menus.",
    badge: "System",
    color: "blue" as const,
  },
  {
    title: "Smooth corners",
    description: "Lisse squircles matched to --radius tokens with zero clipping.",
    badge: "Geometry",
    color: "plum" as const,
  },
  {
    title: "Reduced motion",
    description: "Springs settle immediately when prefers-reduced-motion is on.",
    badge: "Motion",
    color: "sage" as const,
  },
] as const

export function CardGridDemo() {
  const [columns, setColumns] = React.useState<"2" | "3">("3")
  const [gap, setGap] = React.useState<"sm" | "default" | "lg">("default")

  const cols = Number(columns) as 2 | 3

  const code = `<CardGrid columns={${cols}} gap="${gap}">
  {items.map((item) => (
    <Card key={item.title} size="sm">
      <CardHeader>
        <CardTitle>{item.title}</CardTitle>
        <CardAction><Badge color={item.color}>{item.badge}</Badge></CardAction>
      </CardHeader>
      <CardContent>{item.description}</CardContent>
    </Card>
  ))}
</CardGrid>`

  return (
    <PlaygroundFigure code={code}>
      <SurfaceProvider value={1}>
        <div className="bg-surface-1 p-5 sm:p-6">
          <CardGrid columns={cols} gap={gap}>
            {GRID_CARDS.map((item) => (
              <Card key={item.title} size="sm">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                  <CardAction>
                    <Badge color={item.color}>{item.badge}</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  {item.description}
                </CardContent>
              </Card>
            ))}
          </CardGrid>
        </div>
      </SurfaceProvider>
      <PlaygroundRow label="columns">
        <PlaygroundOptions
          label="Grid columns"
          onValueChange={setColumns}
          options={GRID_COLUMN_OPTIONS}
          value={columns}
        />
      </PlaygroundRow>
      <PlaygroundRow label="gap">
        <PlaygroundOptions
          label="Grid gap"
          onValueChange={setGap}
          options={GRID_GAP_OPTIONS}
          value={gap}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const MEDIA_POS_OPTIONS = [
  { value: "start", label: "start" },
  { value: "end", label: "end" },
] as const

const SPLIT_RATIO_OPTIONS = [
  { value: "1/3", label: "1/3" },
  { value: "2/5", label: "2/5" },
  { value: "1/2", label: "1/2" },
] as const

export function CardSplitDemo() {
  const [mediaPosition, setMediaPosition] = React.useState<"start" | "end">(
    "start",
  )
  const [ratio, setRatio] = React.useState<"1/3" | "2/5" | "1/2">("2/5")

  const code = `<CardSplit
  media={
    <img
      alt="Alpine ridge at dusk"
      className="size-full object-cover"
      src="/lightbox/ridge.jpg"
    />
  }
  mediaPosition="${mediaPosition}"
  ratio="${ratio}"
>
  <CardHeader>
    <CardTitle>Field notes: Alpine ridge</CardTitle>
    <CardDescription>Container-aware split layout.</CardDescription>
  </CardHeader>
  <CardContent>
    Switches cleanly from a side-by-side layout to a vertical stack when the container narrows.
  </CardContent>
  <CardFooter bordered>
    <span>4 min read</span>
    <Button size="sm">Open note</Button>
  </CardFooter>
</CardSplit>`

  return (
    <PlaygroundFigure code={code}>
      <SurfaceProvider value={1}>
        <div className="bg-surface-1 p-5 sm:p-6">
          <CardSplit
            media={
              <img
                alt="Alpine ridge at dusk"
                className="size-full object-cover"
                src="/lightbox/ridge.jpg"
              />
            }
            mediaPosition={mediaPosition}
            ratio={ratio}
          >
            <CardHeader>
              <CardTitle>Field notes: Alpine ridge</CardTitle>
              <CardDescription>
                Container-aware split layout built on Elevated.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Uses CSS container queries so the card flips between horizontal
              and stacked orientations based on its own width, not the viewport.
            </CardContent>
            <CardFooter bordered>
              <span>4 min read</span>
              <Button size="sm">Open note</Button>
            </CardFooter>
          </CardSplit>
        </div>
      </SurfaceProvider>
      <PlaygroundRow label="mediaPosition">
        <PlaygroundOptions
          label="Media pane side"
          onValueChange={setMediaPosition}
          options={MEDIA_POS_OPTIONS}
          value={mediaPosition}
        />
      </PlaygroundRow>
      <PlaygroundRow label="ratio">
        <PlaygroundOptions
          label="Media pane ratio"
          onValueChange={setRatio}
          options={SPLIT_RATIO_OPTIONS}
          value={ratio}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
