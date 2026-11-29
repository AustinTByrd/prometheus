import type { Metadata } from "next"
import Link from "next/link"

import {
  FoundationsAccentBoundaries,
  FoundationsBackgrounds,
  FoundationsBreakpoints,
  FoundationsConcentricRadius,
  FoundationsControlSizes,
  FoundationsDropCap,
  FoundationsFocus,
  FoundationsForegrounds,
  FoundationsPaperPreview,
  FoundationsPaperSwatches,
  FoundationsPaperTokens,
  FoundationsProse,
  FoundationsRadius,
  FoundationsSpacing,
  FoundationsTypeRamp,
} from "@/app/demos/foundations-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsSubsection,
} from "@/components/site/docs-article"

export const metadata: Metadata = {
  title: "Foundations — Prometheus",
  description:
    "Color, typography, breakpoints, spacing, and shape for Prometheus.",
}

const toc = [
  { id: "overview", title: "Overview" },
  {
    id: "color",
    title: "Color",
    items: [
      { id: "foreground", title: "Foreground" },
      { id: "accent", title: "Accent and boundaries" },
      { id: "paper-palette", title: "Paper palette" },
    ],
  },
  {
    id: "typography",
    title: "Typography",
    items: [
      { id: "prose", title: "Prose" },
      { id: "drop-cap", title: "Drop cap" },
    ],
  },
  { id: "breakpoints", title: "Breakpoints" },
  {
    id: "space",
    title: "Space and shape",
    items: [
      { id: "spacing", title: "Spacing" },
      { id: "controls", title: "Control sizes" },
      { id: "radius", title: "Radius" },
      { id: "concentric-radius", title: "Concentric radius" },
      { id: "focus", title: "Focus" },
    ],
  },
]

export default function FoundationsPage() {
  return (
    <DocsArticle
      lede="Color, typography, breakpoints, spacing, and shape."
      title="Foundations"
      toc={toc}
    >
      <DocsSection id="color" title="Color">
        <DocsProse>
          Use semantic utilities for their role. <code>text-foreground</code>{" "}
          marks important text; <code>bg-primary</code> is the emphasis fill —
          not a page surface. Light mode is a warm paper-and-ink palette, and
          dark mode swaps the same token names onto warm charcoal and cream. Nested panels use the{" "}
          <Link href="/component/elevated">surface ladder</Link>.
        </DocsProse>
        <FoundationsBackgrounds />
        <div className="flex flex-col gap-10">
          <DocsSubsection id="foreground" title="Foreground">
            <FoundationsForegrounds />
          </DocsSubsection>

          <DocsSubsection id="accent" title="Accent and boundaries">
            <FoundationsAccentBoundaries />
            <DocsProse>
              <code>--primary</code> is the fixed emphasis token (sumi ink in
              light mode, warm cream in dark mode). <code>--ring</code> follows
              it for focus. <code>--border</code> and <code>--input</code> are
              subtle divisions. Use neutral fills for ordinary actions; reserve
              primary for emphasis.
            </DocsProse>
          </DocsSubsection>

          <DocsSubsection id="paper-palette" title="Paper palette">
            <DocsProse>
              Light mode is a single Kanso-inspired warm paper-and-ink
              palette: archival paper surfaces (<code>#f5f2eb</code>), warm
              ivory lifted cards (<code>#fdfcf8</code>), crisp sumi ink
              foregrounds (<code>#1f1d1a</code>, 15.0:1 AAA), warm stone washes
              and hairlines, and AA-verified muted copy (<code>#5f5950</code>,
              6.2:1 AA). Dark mode keeps warm charcoal surfaces and cream
              foregrounds.
            </DocsProse>
            <FoundationsPaperPreview />
            <FoundationsPaperSwatches />
            <FoundationsPaperTokens />
          </DocsSubsection>
        </div>
      </DocsSection>

      <DocsSection id="typography" title="Typography">
        <DocsProse>
          Geist for UI and body. Geist Serif, through <code>font-display</code>,
          for titles from <code>text-xl</code> up. The ramp runs from{" "}
          <code>text-xs</code> to <code>text-5xl</code>. Each step sets size,
          line-height, and tracking together. Product UI usually lives on{" "}
          <code>text-sm</code> and <code>text-xs</code>. <code>base</code>{" "}
          installs this as <code>typography</code>.
        </DocsProse>
        <FoundationsTypeRamp />
        <DocsProse>
          The numbers are size and line-height in pixels. Small type opens
          slightly; display type tightens. The tracking is already on the step.
          Body steps come in two weights: regular (400) for reading, and{" "}
          <code>font-medium</code> (500) for labels and emphasis. Display steps
          keep the heading font's weight.
        </DocsProse>

        <DocsSubsection id="prose" title="Prose">
          <DocsProse>
            Long-form copy uses <code>prose</code>. It sets a 65-character
            measure, the base step, and Geist Serif titles. Paragraphs, lists,
            links, and emphasis come with it. Pair with{" "}
            <Link href="/component/highlight">Highlight</Link> when an editorial
            phrase needs an inline SVG mark behind the text.
          </DocsProse>
          <FoundationsProse />
        </DocsSubsection>

        <DocsSubsection id="drop-cap" title="Drop cap">
          <DocsProse>
            Put <code>drop-cap</code> on a paragraph, or on a{" "}
            <code>prose</code> root so the first paragraph’s opening letter
            sinks in the display face. Height is at least two lines; use{" "}
            <code>drop-cap-3</code> or <code>drop-cap-4</code>, or set{" "}
            <code>--drop-cap-lines</code> (floored at 2). Ships with{" "}
            <code>typography</code>.
          </DocsProse>
          <FoundationsDropCap />
          <CodeBlock>{`<p className="drop-cap">Two lines (default)…</p>
<p className="drop-cap-3">Three lines…</p>
<p className="drop-cap" style={{ "--drop-cap-lines": 5 } as React.CSSProperties}>
  Custom height…
</p>`}</CodeBlock>
        </DocsSubsection>
      </DocsSection>

      <DocsSection id="breakpoints" title="Breakpoints">
        <DocsProse>
          Four widths, shared by the theme (<code>sm:</code>, <code>md:</code>,{" "}
          <code>lg:</code>, <code>xl:</code>) and by <code>breakpoints</code> in{" "}
          <code>@/lib/breakpoints</code>. <code>base</code> installs them. Below{" "}
          <code>breakpoints.md</code>, <code>usePrometheus().isMobile</code> is
          true and the sidebar becomes a sheet.
        </DocsProse>
        <FoundationsBreakpoints />
      </DocsSection>

      <DocsSection id="space" title="Space and shape">
        <div className="flex flex-col gap-10">
          <DocsSubsection id="spacing" title="Spacing">
            <DocsProse>
              Match the nearest layout, then use the 4px rhythm: 4, 8, 12, 16,
              24, 32. Use <code>gap-*</code> in flex stacks, not{" "}
              <code>space-y-*</code>. Use <code>size-*</code> when width and
              height are the same.
            </DocsProse>
            <FoundationsSpacing />
          </DocsSubsection>

          <DocsSubsection id="controls" title="Control sizes">
            <DocsProse>
              Adjacent controls share a height. sm is 28px, default 32px, lg
              36px.
            </DocsProse>
            <FoundationsControlSizes />
          </DocsSubsection>

          <DocsSubsection id="radius" title="Radius">
            <DocsProse>
              <code>--radius</code> is 0.75rem, so <code>rounded-lg</code> is
              12px. Radius follows height: <code>rounded-xs</code> for 24 and
              28px controls, <code>rounded-sm</code> for 32 and 36px controls
              and rows, <code>rounded-md</code> at 44px, and{" "}
              <code>rounded-lg</code> or <code>rounded-xl</code> for cards. CSS
              radius is the fallback for controls. Panels and overlays use Lisse
              squircles — see{" "}
              <Link href="/component/smooth-corners">Smooth Corners</Link> for
              presets (<code>lg</code> menus, <code>xl</code> dialogs).
            </DocsProse>
            <FoundationsRadius />
          </DocsSubsection>

          <DocsSubsection id="concentric-radius" title="Concentric radius">
            <DocsProse>
              Nested surfaces keep an even visual gap around every corner when{" "}
              <code>inner = max(0px, outer − padding)</code>. Put{" "}
              <code>concentric-radius-*</code> (matching any{" "}
              <code>--radius-*</code> token or arbitrary length) and{" "}
              <code>concentric-p-*</code> (or <code>concentric-inset-*</code>{" "}
              with custom padding, plus <code>concentric-border-*</code> for
              bordered containers) on the outer frame, then apply{" "}
              <code>rounded-concentric</code> (or directional variants like{" "}
              <code>rounded-t-concentric</code>) on nested cards, inputs, media,
              and popover rows. <code>Elevated</code>, <code>Menu</code>,{" "}
              <code>Select</code>, and <code>Dialog</code> publish their outer
              radius automatically; dynamic layouts can also use{" "}
              <code>concentricStyle</code> and <code>concentricRadius</code>{" "}
              from <code>@/lib/concentric-radius</code>.
            </DocsProse>
            <FoundationsConcentricRadius />
          </DocsSubsection>

          <DocsSubsection id="focus" title="Focus">
            <DocsProse>
              Keep the shared keyboard outline: a ring token at{" "}
              <code>ring-3 ring-ring/50</code> with <code>border-ring</code>.
              Nested panels use <code>shadow-surface-*</code> rather than a
              separate control shadow. See{" "}
              <Link href="/component/elevated#attention">
                Attention and focus
              </Link>{" "}
              for how tooltips, drawers, and modal dialogs guide focus across
              layers.
            </DocsProse>
            <FoundationsFocus />
            <CodeBlock>{`focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50`}</CodeBlock>
          </DocsSubsection>
        </div>
      </DocsSection>
    </DocsArticle>
  )
}
