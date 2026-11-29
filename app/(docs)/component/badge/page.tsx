import type { Metadata } from "next"
import Link from "next/link"

import { BadgeDemo, BadgePillSpacingDemo } from "@/app/demos/badge-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Badge — Prometheus",
  description:
    "Soft pill labels on the Data Foundations pastel palette, plus a neutral muted default. A translucent tint sits over the local surface so the wash stays stable on any parent.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "pill-spacing", title: "Pill spacing" },
  { id: "color", title: "Color" },
  { id: "api", title: "API" },
]

const usageSample = `import { CheckIcon } from "@heroicons/react/16/solid"
import { Badge } from "@/components/ui/badge"

<Badge>Draft</Badge>
<Badge color="blue">Live</Badge>
<Badge color="sage">
  <CheckIcon />
  Approved
</Badge>
<Badge color="sage" size="lg">Healthy</Badge>`

export default function BadgePage() {
  const item = getCatalogItem("badge")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="usage" title="Usage">
        <DocsProse>
          Soft tags on the Data Foundations palette. Leave <code>color</code>{" "}
          off for a muted neutral. <code>size=&quot;lg&quot;</code> is one step
          up for denser labels and titles. Icons and bare text children adjust
          their own edge spacing automatically.
        </DocsProse>
        <BadgeDemo />
        <CodeBlock>{usageSample}</CodeBlock>
      </DocsSection>
      <DocsSection id="pill-spacing" title="Pill spacing">
        <DocsProse>
          Fixed horizontal padding looks off-center on a pill: an icon sits too
          far inside the round cap, while a text edge loses{" "}
          <code>r × (1 − π/4)</code> of optical area to the corner curve.{" "}
          <code>Badge</code> derives the exact pill radius{" "}
          <code>--pill: calc(var(--py) + 0.5lh)</code> (never{" "}
          <code>999px</code>) and sets <code>--edge</code> on each direct child
          so icons stay concentric and labels keep matched optical space in any
          order.
        </DocsProse>
        <BadgePillSpacingDemo />
      </DocsSection>
      <DocsSection id="color" title="Color">
        <DocsProse>
          Colors are the{" "}
          <Link href="/component/data-foundations">Data Foundations</Link>{" "}
          six: blue, sand, terracotta, plum, sage, amber. Soft tags clear 7:1
          in light and dark. Pass any CSS color and the tag shades mix from it.
        </DocsProse>
      </DocsSection>
      <DocsSection id="api" title="API">
        <DocsTable
          headers={["Prop", "Values"]}
          rows={[
            [
              <code key="p">color</code>,
              "blue · sand · terracotta · plum · sage · amber · CSS color",
            ],
            [<code key="p">size</code>, "default · lg"],
          ]}
        />
        <DocsTable
          headers={["CSS variable", "Default"]}
          rows={[
            [<code key="v">--py</code>, "0.25em (default) · 0.3em (lg)"],
            [<code key="v">--px</code>, "0.5em (default) · 0.6em (lg)"],
            [
              <code key="v">--pill</code>,
              "calc(var(--py) + 0.5lh) — exact pill radius",
            ],
            [
              <code key="v">--r</code>,
              "var(--pill) — override to a fixed length for flatter corners",
            ],
            [
              <code key="v">--edge</code>,
              "calc(var(--py) - var(--px)) on icons; calc(var(--r) * (1 - pi / 4) * var(--r) / var(--pill)) on labels",
            ],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
