import type { Metadata } from "next"

import {
  EmptyFixFlowDemo,
  EmptyReducedMotionDemo,
  EmptyVisualFlowDemo,
} from "@/app/demos/empty-docs"
import { EmptyDemo } from "@/app/demos/states-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { MachineSections, statesToc } from "@/components/site/machine-sections"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Empty — Prometheus",
  description:
    "Static empty views and composable fix-flow takeovers that move from idle through loading, syncing, and success into the revealed content.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "fix-flow", title: "Fix-flow takeover" },
  { id: "single-icon", title: "Single-icon flow" },
  { id: "reduced-motion", title: "Reduced motion" },
  { id: "static", title: "Static empty" },
  { id: "api", title: "API" },
]

const staticSample = `<Empty
  icon={<InboxIcon />}
  title="No orders yet"
  description="Orders you create will show up here."
  actions={<Button>New order</Button>}
/>`

export default function EmptyPage() {
  const item = getCatalogItem("empty")
  if (!item) return null

  return (
    <DocsArticle
      lede={item.description}
      title={item.title}
      toc={[...toc, ...statesToc("empty")]}
    >
      <DocsSection id="fix-flow" title="Fix-flow takeover">
        <DocsProse>
          When an empty view can be resolved in place — connecting a calendar,
          syncing a workspace, or importing records — compose{" "}
          <code>EmptyState</code> with a <code>status</code> prop (
          <code>idle</code>, <code>loading</code>, <code>syncing</code>,{" "}
          <code>success</code>, <code>revealed</code>). Pressing the action
          swaps the label in place to a centered <code>Spinner</code>, collapses
          the action row to cede focus as the bridge draws closer and streams
          data, pops a sage check on completion, and dissolves cleanly into{" "}
          <code>EmptyStateContent</code> with focus handoff and polite{" "}
          <code>aria-live</code> announcements.
        </DocsProse>
        <EmptyFixFlowDemo />
      </DocsSection>

      <DocsSection id="single-icon" title="Single-icon flow">
        <DocsProse>
          Use <code>EmptyStateVisual</code> instead of{" "}
          <code>EmptyStateBridge</code> when a fix-flow does not connect two
          endpoints. The tile holds an outline icon while idle, swaps to a
          spinner while syncing, and springs into a sage check before revealing
          content.
        </DocsProse>
        <EmptyVisualFlowDemo />
      </DocsSection>

      <DocsSection id="reduced-motion" title="Reduced motion">
        <DocsProse>
          <code>EmptyState</code> reads{" "}
          <code>prefers-reduced-motion</code> automatically and accepts an
          optional <code>reducedMotion</code> prop. When reduced motion is
          active, vertical push travel, blur, scale, and looping stream
          animations collapse to fast opacity fades while keeping every state
          indicator legible.
        </DocsProse>
        <EmptyReducedMotionDemo />
      </DocsSection>

      <DocsSection id="static" title="Static empty">
        <DocsProse>
          For straightforward empty views with no inline takeover, use{" "}
          <code>Empty</code>. Icon, title, one sentence, and actions. Leave
          sizing to the component and pass icons from{" "}
          <code>@heroicons/react/24/outline</code>, since the slot renders at
          32px.
        </DocsProse>
        <EmptyDemo />
        <CodeBlock>{staticSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsProse>
          All composable parts read status and motion preferences from{" "}
          <code>EmptyState</code> via <code>useEmptyState</code>. Root, title,
          and description accept Base UI <code>render</code> props for semantic
          element overrides.
        </DocsProse>
        <DocsTable
          headers={["Component / Prop", "Type", "Default"]}
          rows={[
            [
              <code key="st">EmptyState · status</code>,
              '"idle" | "loading" | "syncing" | "success" | "revealed"',
              '"idle"',
            ],
            [
              <code key="ds">EmptyState · defaultStatus</code>,
              "EmptyStateStatus",
              '"idle"',
            ],
            [
              <code key="os">EmptyState · onStatusChange</code>,
              "(status: EmptyStateStatus) => void",
              "—",
            ],
            [
              <code key="rv">EmptyState · revealed</code>,
              "boolean",
              'status === "revealed"',
            ],
            [
              <code key="rm">EmptyState · reducedMotion</code>,
              "boolean",
              "system preference",
            ],
            [
              <code key="an">EmptyState · announcement</code>,
              "string | Partial<Record<EmptyStateStatus, string>>",
              "active heading + defaults",
            ],
            [
              <code key="br">EmptyStateBridge · from / to</code>,
              "ReactNode / ReactNode",
              "—",
            ],
            [
              <code key="vs">EmptyStateVisual · icon / successIcon</code>,
              "ReactNode / ReactNode",
              "— / CheckIcon",
            ],
            [
              <code key="bd">EmptyStateBackdrop · rows</code>,
              "number",
              "5",
            ],
            [
              <code key="hd">EmptyStateHeader · stepKey</code>,
              "string",
              "derived from children",
            ],
            [
              <code key="as">EmptyStateActions · hideOn</code>,
              "EmptyStateStatus[]",
              '["syncing", "success", "revealed"]',
            ],
            [
              <code key="ac">EmptyStateAction · loading / loadingLabel</code>,
              "boolean / string",
              'status === "loading" / "Working…"',
            ],
            [
              <code key="ct">EmptyStateContent</code>,
              "Revealed content container with focus handoff",
              "—",
            ],
            [
              <code key="em">Empty · icon / title / description / actions</code>,
              "Simple static empty view",
              "—",
            ],
          ]}
        />
      </DocsSection>

      <MachineSections slug="empty" />
    </DocsArticle>
  )
}
