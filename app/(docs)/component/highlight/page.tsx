import type { Metadata } from "next"
import Link from "next/link"

import {
  HighlightColorsDemo,
  HighlightMotionDemo,
  HighlightMultilineDemo,
  HighlightPlaygroundDemo,
  HighlightVariantsDemo,
} from "@/app/demos/highlight-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Highlight — Prometheus",
  description:
    "Inline SVG text highlights behind prose or display copy: marker, brush, underline, and circle variants. Isolated stacking keeps marks above parent backgrounds, wraps across lines, and draws in while respecting reduced motion.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "variants", title: "Variants" },
  { id: "wrapping", title: "Multi-line wrapping" },
  { id: "color", title: "Color" },
  { id: "motion", title: "Draw-in motion" },
  { id: "accessibility", title: "Accessibility" },
  { id: "api", title: "API" },
]

const usageSample = `import { Highlight } from "@/components/ui/highlight"

<p className="prose">
  Surfaces stay legible when{" "}
  <Highlight>every mark sits in its own stacking context</Highlight>{" "}
  and <Highlight variant="underline" color="blue">wraps cleanly</Highlight>{" "}
  inside <Highlight variant="circle" color="sage">body copy</Highlight>.
</p>`

export default function HighlightPage() {
  const item = getCatalogItem("highlight")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="usage" title="Usage">
        <DocsProse>
          Wrap any inline phrase in <code>Highlight</code> inside body copy,
          <code>prose</code>, or a <code>font-display</code> heading from{" "}
          <Link href="/typography">Typography</Link>. The span establishes{" "}
          <code>isolation: isolate</code> so the decorative SVG sits at{" "}
          <code>-z-10</code> behind the letters without ever disappearing behind
          a card or page background.
        </DocsProse>
        <HighlightPlaygroundDemo />
        <CodeBlock>{usageSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="variants" title="Variants">
        <DocsProse>
          Four expressive SVG marks cover filled and stroked emphasis:{" "}
          <code>marker</code> (the default chisel-tip swipe),{" "}
          <code>brush</code> (a freer ink sweep), <code>underline</code> (a
          tapered pen stroke beneath the baseline), and <code>circle</code> (a
          hand-drawn loop for short focal words).
        </DocsProse>
        <HighlightVariantsDemo />
      </DocsSection>

      <DocsSection id="wrapping" title="Multi-line wrapping">
        <DocsProse>
          Marks add no padding, so the text keeps the exact same position and
          wrapping whether or not it is highlighted. Each wrapped line receives
          its own aligned SVG mark measured from the inline box fragments, and
          the mark bleeds slightly past the text on either side. Drag the width
          slider to see the marks reflow across two and three lines.
        </DocsProse>
        <HighlightMultilineDemo />
      </DocsSection>

      <DocsSection id="color" title="Color">
        <DocsProse>
          Colors draw from the{" "}
          <Link href="/component/data-foundations">Data Foundations</Link>{" "}
          palette — <code>sand</code> (default), <code>amber</code>,{" "}
          <code>terracotta</code>, <code>sage</code>, <code>blue</code>, and{" "}
          <code>plum</code> — plus <code>primary</code> or any CSS color. Fill
          opacity is calibrated per hue in light mode and uses the translucent
          dark palette tokens in dark mode so text stays readable on both warm
          paper and elevated surfaces.
        </DocsProse>
        <HighlightColorsDemo />
      </DocsSection>

      <DocsSection id="motion" title="Draw-in motion">
        <DocsProse>
          Pass <code>animate</code> to reveal the mark when it enters the
          viewport, using the shared considered duration and enter curve from{" "}
          <Link href="/component/motion">Motion</Link>. Multi-line highlights
          stagger from line to line. Under{" "}
          <code>prefers-reduced-motion: reduce</code>, the hidden start state is
          skipped and the finished mark renders immediately.
        </DocsProse>
        <HighlightMotionDemo />
      </DocsSection>

      <DocsSection id="accessibility" title="Accessibility">
        <DocsProse>
          Every decorative SVG carries <code>aria-hidden=&quot;true&quot;</code>{" "}
          and <code>focusable=&quot;false&quot;</code>, and the wrapper renders
          a plain inline <code>&lt;span&gt;</code> so screen readers read the
          surrounding sentence naturally without extra announcements or
          punctuation breaks.
        </DocsProse>
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsTable
          headers={["Prop", "Values"]}
          rows={[
            [
              <code key="p">variant</code>,
              "marker (default) · brush · underline · circle",
            ],
            [
              <code key="p">color</code>,
              "sand (default) · amber · terracotta · sage · blue · plum · primary · CSS color",
            ],
            [
              <code key="p">animate</code>,
              "boolean (default false). Draws in on viewport entry; honors reduced motion.",
            ],
            [
              <code key="p">delay</code>,
              "number in ms (default 0). Initial delay before the draw-in starts.",
            ],
          ]}
        />
        <DocsTable
          headers={["CSS variable", "Default"]}
          rows={[
            [
              <code key="v">--highlight-duration</code>,
              "var(--duration-considered, 480ms). Draw-in transition duration.",
            ],
            [
              <code key="v">--highlight-stagger</code>,
              "110ms. Stagger between consecutive lines on wrapped highlights.",
            ],
            [
              <code key="v">--highlight-fill</code>,
              "Derived from color. Override to customize filled marks (marker, brush).",
            ],
            [
              <code key="v">--highlight-stroke</code>,
              "Derived from color. Override to customize stroked marks (underline, circle).",
            ],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
