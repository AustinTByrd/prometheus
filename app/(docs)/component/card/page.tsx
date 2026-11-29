import type { Metadata } from "next"
import Link from "next/link"

import {
  CardBentoDemo,
  CardGridDemo,
  CardSplitDemo,
  CardStackPlaygroundDemo,
  CardVariantsDemo,
} from "@/app/demos/card-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Card — Prometheus",
  description:
    "Composable elevated Card primitives and layout blocks: a macOS history-deck CardStack with configurable depth, cycling, and spring fan-out, plus CardGrid, CardBento, CardSplit, and CardMetric.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "stack", title: "History deck stack" },
  { id: "variants", title: "Variants & sizes" },
  { id: "bento", title: "Bento & metrics" },
  { id: "grid", title: "Responsive grid" },
  { id: "split", title: "Split card" },
  { id: "api", title: "API" },
]

const usageSample = `import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardStack,
  CardTitle,
} from "@/components/ui/card"

<CardStack controls="bottom" visibleCount={4} offset={12} scaleStep={0.05}>
  {history.map((item) => (
    <Card key={item.id}>
      <CardHeader>
        <CardTitle>{item.title}</CardTitle>
        <CardAction>{item.timestamp}</CardAction>
      </CardHeader>
      <CardContent>{item.body}</CardContent>
    </Card>
  ))}
</CardStack>`

export default function CardPage() {
  const item = getCatalogItem("card")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="usage" title="Usage">
        <DocsProse>
          <code>Card</code> builds on{" "}
          <Link href="/component/elevated">Elevated</Link> with Lisse smooth
          corners and the shared surface ladder, so buttons, menus, and badges
          inside a card automatically read their substrate. Compose cards on
          their own or arrange them with <code>CardStack</code>,{" "}
          <code>CardBento</code>, <code>CardGrid</code>, <code>CardSplit</code>,
          and <code>CardMetric</code>.
        </DocsProse>
        <CodeBlock>{usageSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="stack" title="History deck stack">
        <DocsProse>
          <code>CardStack</code> places the newest card in front and steps
          earlier cards backward along the z-axis with configurable{" "}
          <code>visibleCount</code>, <code>offset</code>,{" "}
          <code>scaleStep</code>, and <code>fadeStep</code>. Each receding card
          stays opaque and softens toward the substrate via a surface scrim so
          deeper text never bleeds through. Click any peeking card, use arrow
          keys, or toggle Expand to fan the deck into a vertical list; reduced
          motion settles transforms immediately.
        </DocsProse>
        <CardStackPlaygroundDemo />
      </DocsSection>

      <DocsSection id="variants" title="Variants & sizes">
        <DocsProse>
          Reach for <code>elevated</code> by default. Use <code>outlined</code>{" "}
          or <code>subtle</code> for lower-emphasis groupings, and set{" "}
          <code>interactive</code> when the whole card acts as a focusable
          target.
        </DocsProse>
        <CardVariantsDemo />
      </DocsSection>

      <DocsSection id="bento" title="Bento & metrics">
        <DocsProse>
          Pair <code>CardBento</code> and <code>CardBentoItem</code> with{" "}
          <code>CardMetric</code> for asymmetric overview dashboards. Spans use
          container queries so the composition collapses cleanly in narrow
          columns.
        </DocsProse>
        <CardBentoDemo />
      </DocsSection>

      <DocsSection id="grid" title="Responsive grid">
        <DocsProse>
          <code>CardGrid</code> arranges uniform cards with container-query
          breakpoints instead of viewport widths, keeping dense panels
          predictable inside sidebars and split panes.
        </DocsProse>
        <CardGridDemo />
      </DocsSection>

      <DocsSection id="split" title="Split card">
        <DocsProse>
          <code>CardSplit</code> pairs a media or preview pane beside a
          structured body pane with a hairline divider, flipping vertically once
          its container narrows.
        </DocsProse>
        <CardSplitDemo />
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsTable
          headers={["Card prop", "Values"]}
          rows={[
            [<code key="p">variant</code>, "elevated (default) · outlined · subtle"],
            [<code key="p">size</code>, "sm · default · lg"],
            [<code key="p">interactive</code>, "boolean — hover wash & focus ring"],
            [<code key="p">offset</code>, "Surface ladder steps (default 2)"],
            [<code key="p">shadowLevel</code>, "Fixed shadow weight (default 2)"],
            [<code key="p">corners</code>, "Lisse preset or SmoothCornerOptions"],
          ]}
        />
        <DocsTable
          headers={["CardStack prop", "Values"]}
          rows={[
            [<code key="p">visibleCount</code>, "Visible cards in collapsed deck (default 4)"],
            [<code key="p">offset</code>, "Vertical peek in px per depth step (default 12)"],
            [<code key="p">scaleStep</code>, "Scale reduction per depth step (default 0.05)"],
            [<code key="p">fadeStep</code>, "Substrate scrim fade per depth step (default 0.2)"],
            [<code key="p">direction</code>, "up (default) · down"],
            [<code key="p">expandGap</code>, "Gap in px between expanded cards (default 12)"],
            [<code key="p">expanded / defaultExpanded</code>, "Controlled or uncontrolled fan-out"],
            [<code key="p">activeIndex / defaultActiveIndex</code>, "Controlled or uncontrolled front card"],
            [<code key="p">loop</code>, "Wrap cycling at ends (default true)"],
            [<code key="p">interactive</code>, "Click peeking cards & hover fan (default true)"],
            [<code key="p">controls</code>, "none (default) · top · bottom"],
          ]}
        />
        <DocsTable
          headers={["Layout block", "Key props"]}
          rows={[
            [<code key="p">CardGrid</code>, "columns (1–4) · gap (sm · default · lg)"],
            [<code key="p">CardBento / CardBentoItem</code>, "columns (2–4) · colSpan (1–3 | full) · rowSpan (1–2)"],
            [<code key="p">CardSplit</code>, "media · mediaPosition (start · end) · ratio (1/3 · 2/5 · 1/2)"],
            [<code key="p">CardMetric</code>, "label · value · delta · detail · icon"],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
