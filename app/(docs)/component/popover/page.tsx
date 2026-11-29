import type { Metadata } from "next"
import Link from "next/link"

import {
  PopoverActionPanelDemo,
  PopoverPlacementDemo,
  PopoverSourceChipDemo,
  PopoverSurfaceDemo,
  PopoverVsTooltipDemo,
} from "@/app/demos/popover-docs"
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
  title: "Popover — Prometheus",
  description:
    "Base UI popover that lifts two surface steps off its substrate, with Lisse smooth corners, hover-or-click source-chip preview cards, and anchored interactive panels.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "preview-cards", title: "Preview & source chips" },
  { id: "popover-vs-tooltip", title: "Popover vs Tooltip" },
  { id: "placement", title: "Placement and arrow" },
  { id: "surfaces", title: "On surfaces" },
  { id: "accessibility", title: "Accessibility" },
  { id: "composition", title: "Composition" },
  { id: "api", title: "API" },
]

const usageSample = `import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

<Popover>
  <PopoverTrigger render={<Button size="sm" variant="outlined" />}>
    Add binding
  </PopoverTrigger>
  <PopoverContent align="start">
    <PopoverHeader>
      <PopoverTitle>Attach binding</PopoverTitle>
      <PopoverDescription>
        Search resources without leaving the current view.
      </PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>`

const compositionSample = `import {
  Popover,
  PopoverArrow,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
  PopoverViewport,
} from "@/components/ui/popover"

<Popover>
  <PopoverTrigger render={<Button />}>Inspect</PopoverTrigger>
  <PopoverPortal container={panelRef}>
    <PopoverPositioner side="bottom" sideOffset={10} sticky>
      <PopoverPopup size="sm" variant="preview">
        <PopoverArrow />
        <PopoverViewport>Custom anchored layout</PopoverViewport>
      </PopoverPopup>
    </PopoverPositioner>
  </PopoverPortal>
</Popover>`

export default function PopoverPage() {
  const item = getCatalogItem("popover")
  if (!item) return null

  return (
    <DocsArticle
      lede={item.description}
      title={item.title}
      toc={[...toc, ...statesToc("popover")]}
    >
      <DocsSection id="usage" title="Usage">
        <DocsProse>
          A popover anchors interactive controls or rich preview cards beside
          the element that opened it. Use it for lightweight pickers, quick
          filters, inline settings, and citation previews where opening a{" "}
          <Link href="/component/dialog">Dialog</Link> would break context.{" "}
          <code>PopoverTrigger</code> renders a button, so pass an existing
          control through <code>render</code> instead of nesting buttons.
        </DocsProse>
        <PopoverActionPanelDemo />
        <CodeBlock>{usageSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="preview-cards" title="Preview & source chips">
        <DocsProse>
          AI answers, citations, and inline entity chips often preview metadata
          on hover while keeping links and copy buttons clickable inside the
          card. <code>PopoverSourceChip</code> pairs Base UI&apos;s{" "}
          <code>openOnHover</code> (180ms open delay, 120ms close delay) with
          full click and keyboard support, and{" "}
          <code>PopoverContent variant=&quot;preview&quot;</code> gives the card
          tighter density and reading width. Share one{" "}
          <code>createPopoverHandle</code> across inline chips so moving from
          one citation to the next transitions inside a single{" "}
          <code>PopoverViewport</code>.
        </DocsProse>
        <PopoverSourceChipDemo />
      </DocsSection>

      <DocsSection id="popover-vs-tooltip" title="Popover vs Tooltip">
        <DocsProse>
          Reach for a <Link href="/component/tooltip">Tooltip</Link> when the
          floating surface is a short, read-only label or truncated string that
          never needs focus or clicks. Reach for a <code>Popover</code> as soon
          as the popup holds links, copy buttons, filters, or rich metadata—or
          needs to open reliably on touch screens.
        </DocsProse>
        <PopoverVsTooltipDemo />
        <DocsTable
          headers={["Criterion", "Tooltip", "Popover"]}
          rows={[
            [
              "Interactive content",
              "None — plain text and an optional shortcut only.",
              "Links, copy actions, inputs, pickers, and preview cards.",
            ],
            [
              "Trigger",
              "Hover and keyboard focus.",
              "Click / keyboard by default; optional openOnHover for preview chips.",
            ],
            [
              "Focus",
              "Never steals or receives focus.",
              "Moves focus into the popup on click; stays off the card on hover.",
            ],
            [
              "Touch devices",
              "No hover fallback — never put required info here.",
              "Tap to toggle, tap outside or Escape to dismiss.",
            ],
            [
              "Reach for it when",
              "Naming an icon button, showing a shortcut, or revealing clipped text.",
              "Adding an anchored picker, quick filter, or AI source-chip preview card.",
            ],
          ]}
        />
      </DocsSection>

      <DocsSection id="placement" title="Placement and arrow">
        <DocsProse>
          Bottom is the default for action panels so the popup flows downward
          from the trigger. Use <code>top</code> with <code>showArrow</code> for
          inline source chips so the card sits clear of the reading line. Base
          UI flips the side and shifts alignment automatically when the popup
          would leave the viewport.
        </DocsProse>
        <PopoverPlacementDemo />
      </DocsSection>

      <DocsSection id="surfaces" title="On surfaces">
        <DocsProse>
          Like <Link href="/component/menu">Menu</Link> and{" "}
          <Link href="/component/tooltip">Tooltip</Link>, the popup reads its
          substrate from the{" "}
          <Link href="/component/elevated">surface ladder</Link> and lifts two
          steps with a fixed <code>shadow-surface-3</code>. Surface context
          follows the React tree through the portal, so controls inside a
          popover automatically calibrate against the popover&apos;s own level.
        </DocsProse>
        <PopoverSurfaceDemo />
      </DocsSection>

      <DocsSection id="accessibility" title="Accessibility">
        <DocsProse>
          Base UI links <code>PopoverTitle</code> and{" "}
          <code>PopoverDescription</code> via <code>aria-labelledby</code> and{" "}
          <code>aria-describedby</code>, closes on Escape and outside presses,
          and returns focus to the trigger when dismissed. When{" "}
          <code>openOnHover</code> is enabled on <code>PopoverSourceChip</code>,
          hovering never steals focus from the page, while pressing Enter,
          Space, or clicking opens the card for keyboard and touch users.
        </DocsProse>
      </DocsSection>

      <DocsSection id="composition" title="Composition">
        <DocsProse>
          <code>PopoverContent</code> bundles the portal, positioner, popup, and
          optional arrow. Drop down to the individual parts when you need a
          custom portal container, a backdrop, or a sticky positioner. Put{" "}
          <code>PopoverArrow</code> directly inside <code>PopoverPopup</code>{" "}
          so it stays outside the Lisse squircle clip and above the drop shadow.
        </DocsProse>
        <CodeBlock>{compositionSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsProse>
          <code>Popover</code>, <code>PopoverTrigger</code>, and{" "}
          <code>PopoverClose</code> accept every Base UI prop.{" "}
          <code>PopoverContent</code> accepts every <code>Popup</code> prop,
          plus:
        </DocsProse>
        <DocsTable
          headers={["Prop", "Values", "Default"]}
          rows={[
            [
              <code key="p">variant</code>,
              "default · preview",
              <code key="d">default</code>,
            ],
            [
              <code key="p">size</code>,
              "sm · default · lg",
              <code key="d">default</code>,
            ],
            [
              <code key="p">side</code>,
              "top · right · bottom · left · inline-start · inline-end",
              <code key="d">bottom</code>,
            ],
            [
              <code key="p">align</code>,
              "start · center · end",
              <code key="d">center</code>,
            ],
            [
              <code key="p">sideOffset</code>,
              "number · function",
              <span key="d">
                <code>10</code> with the arrow, <code>6</code> without
              </span>,
            ],
            [
              <code key="p">alignOffset</code>,
              "number · function",
              <code key="d">0</code>,
            ],
            [
              <code key="p">showArrow</code>,
              "boolean",
              <code key="d">false</code>,
            ],
            [
              <code key="p">arrowPadding</code>,
              "number",
              <code key="d">8</code>,
            ],
            [
              <code key="p">collisionBoundary</code>,
              "Element · Element[] · Rect",
              <code key="d">clipping-ancestors</code>,
            ],
            [
              <code key="p">collisionPadding</code>,
              "number · object",
              <code key="d">8</code>,
            ],
            [
              <code key="p">sticky</code>,
              "boolean",
              <code key="d">false</code>,
            ],
            [
              <code key="p">positionMethod</code>,
              "absolute · fixed",
              <code key="d">absolute</code>,
            ],
            [
              <code key="p">container</code>,
              "HTMLElement · ShadowRoot · ref",
              <code key="d">body</code>,
            ],
            [
              <code key="p">keepMounted</code>,
              "boolean",
              <code key="d">false</code>,
            ],
          ]}
        />
        <DocsProse>
          <code>PopoverSourceChip</code> wraps <code>PopoverTrigger</code> with
          pill styling, an optional numeric <code>index</code> badge, and
          defaults <code>openOnHover</code> to <code>true</code> (
          <code>delay=180</code>, <code>closeDelay=120</code>).{" "}
          <code>popoverContentVariants</code> exposes the size and variant
          classes, and <code>createPopoverHandle</code> creates a typed handle
          for detached triggers.
        </DocsProse>
      </DocsSection>
      <MachineSections slug="popover" />
    </DocsArticle>
  )
}
