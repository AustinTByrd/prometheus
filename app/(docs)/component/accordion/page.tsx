import type { Metadata } from "next"

import {
  AccordionFindInPageDemo,
  AccordionPlaygroundDemo,
} from "@/app/demos/accordion-docs"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import {
  MachineSections,
  statesToc,
} from "@/components/site/machine-sections"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Accordion — Prometheus",
  description:
    "Base UI accordion with single or multi-expand, smooth height and indicator motion, keyboard navigation, and hidden=\"until-found\" enabled by default.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "playground", title: "Playground" },
  { id: "find-in-page", title: "Find in page" },
  ...statesToc("accordion"),
  { id: "api", title: "API" },
]

export default function AccordionPage() {
  const item = getCatalogItem("accordion")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="playground" title="Playground">
        <DocsProse>
          <code>Accordion</code> wraps Base UI <code>Accordion</code> with three
          surface treatments — hairline rules (<code>default</code>), an{" "}
          <code>Elevated</code> card (<code>contained</code>), and stepped
          individual cards (<code>separated</code>). Panel height animates via{" "}
          <code>--accordion-panel-height</code> on{" "}
          <code>--duration-standard</code> and <code>--ease-enter</code>, and
          snaps immediately under <code>prefers-reduced-motion</code>.
        </DocsProse>
        <AccordionPlaygroundDemo />
      </DocsSection>

      <DocsSection id="find-in-page" title="Find in page">
        <DocsProse>
          Most accordions unmount closed panels, which breaks{" "}
          <kbd className="font-mono">⌘F</kbd> because the browser cannot search
          text that is not in the DOM. Prometheus sets{" "}
          <code>hiddenUntilFound=&#123;true&#125;</code> by default: collapsed
          panels stay mounted with <code>hidden=&quot;until-found&quot;</code>,
          and when a browser search matches hidden text, the{" "}
          <code>beforematch</code> event opens the matching item immediately
          with zero transition delay so scrolling lands in place.
        </DocsProse>
        <AccordionFindInPageDemo />
      </DocsSection>

      <MachineSections slug="accordion" />

      <DocsSection id="api" title="API">
        <DocsProse>
          All Base UI <code>Accordion.Root</code>, <code>Accordion.Item</code>,{" "}
          <code>Accordion.Header</code>, <code>Accordion.Trigger</code>, and{" "}
          <code>Accordion.Panel</code> props pass through.
        </DocsProse>
        <DocsTable
          headers={["Component / Prop", "Type", "Default"]}
          rows={[
            [
              <code key="v">Accordion · variant</code>,
              '"default" | "contained" | "separated"',
              '"default"',
            ],
            [
              <code key="i">Accordion · indicator</code>,
              '"chevron" | "plus" | "none"',
              '"chevron"',
            ],
            [<code key="m">Accordion · multiple</code>, "boolean", "false"],
            [
              <code key="h">Accordion · hiddenUntilFound</code>,
              "boolean",
              "true",
            ],
            [
              <code key="dv">Accordion · defaultValue / value</code>,
              "Value[]",
              "[]",
            ],
            [
              <code key="iv">AccordionItem · value</code>,
              "Value",
              "auto-generated",
            ],
            [
              <code key="ti">AccordionTrigger · indicator</code>,
              '"chevron" | "plus" | "none"',
              "inherits Accordion",
            ],
            [
              <code key="pk">AccordionPanel · keepMounted</code>,
              "boolean",
              "false (DOM kept when hiddenUntilFound is true)",
            ],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
