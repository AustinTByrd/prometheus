import type { Metadata } from "next"
import Link from "next/link"

import {
  FaqCategoriesDemo,
  FaqComposableDemo,
  FaqPlaygroundDemo,
} from "@/app/demos/faq-docs"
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
  title: "FAQ — Prometheus",
  description:
    "Composable Q/A FAQ block built on Accordion with stacked and split layouts, hairline, contained, and separated framing, category tabs or grouped sections, and find-in-page expansion.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "playground", title: "Playground" },
  { id: "categories", title: "Categories & groups" },
  { id: "find-in-page", title: "Find in page & rich answers" },
  ...statesToc("faq"),
  { id: "api", title: "API" },
]

export default function FaqPage() {
  const item = getCatalogItem("faq")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="playground" title="Playground">
        <DocsProse>
          <code>Faq</code> composes a header, a list of questions built on{" "}
          <Link href="/component/accordion">Accordion</Link>, and an optional
          footer. Switch between <code>stacked</code> and container-responsive{" "}
          <code>split</code> layouts, pick hairline (<code>default</code>),{" "}
          <code>contained</code>, or <code>separated</code> framing, and choose
          single or multi-expand behavior.
        </DocsProse>
        <FaqPlaygroundDemo />
      </DocsSection>

      <DocsSection id="categories" title="Categories & groups">
        <DocsProse>
          Larger FAQs can organize questions in two ways: filter by topic with{" "}
          <code>FaqCategories</code> (wrapped around Prometheus{" "}
          <Link href="/component/tabs">Tabs</Link>), or render every topic
          together with <code>FaqGroup</code> inside a single{" "}
          <code>FaqList</code> so all answers stay searchable in the page at
          once.
        </DocsProse>
        <FaqCategoriesDemo />
      </DocsSection>

      <DocsSection id="find-in-page" title="Find in page & rich answers">
        <DocsProse>
          <code>FaqList</code> keeps{" "}
          <code>hiddenUntilFound=&#123;true&#125;</code> on by default so{" "}
          <kbd className="font-mono">⌘F</kbd> still finds text inside collapsed
          answers and opens the matching row automatically. When an answer needs
          structured markup beyond plain text, compose{" "}
          <code>FaqQuestion</code> and <code>FaqAnswer</code> inside{" "}
          <code>FaqItem</code>.
        </DocsProse>
        <FaqComposableDemo />
      </DocsSection>

      <MachineSections slug="faq" />

      <DocsSection id="api" title="API">
        <DocsProse>
          <code>FaqList</code> forwards every prop from{" "}
          <Link href="/component/accordion">Accordion</Link> (including{" "}
          <code>variant</code>, <code>indicator</code>, <code>multiple</code>,{" "}
          <code>hiddenUntilFound</code>, <code>value</code>,{" "}
          <code>defaultValue</code>, and <code>onValueChange</code>).
        </DocsProse>
        <DocsTable
          headers={["Component / Prop", "Type", "Default"]}
          rows={[
            [
              <code key="fl">Faq · layout</code>,
              '"stacked" | "split"',
              '"stacked"',
            ],
            [
              <code key="fa">Faq · align</code>,
              '"start" | "center"',
              '"start"',
            ],
            [
              <code key="fh">FaqHeader / FaqEyebrow / FaqTitle / FaqDescription</code>,
              "Section heading slots",
              "—",
            ],
            [
              <code key="fc">FaqCategories · categories / value / onValueChange</code>,
              "FaqCategoryOption[] / string / (value: string) => void",
              "—",
            ],
            [
              <code key="flist">FaqList · variant / indicator / multiple / hiddenUntilFound</code>,
              "Forwarded to Accordion",
              '"default" / "chevron" / false / true',
            ],
            [
              <code key="fg">FaqGroup · label / description</code>,
              "ReactNode / ReactNode",
              "—",
            ],
            [
              <code key="fi">FaqItem · value / question / answer / headingAs</code>,
              'string / ReactNode / ReactNode / "h2" | "h3" | "h4"',
              '— / — / — / "h3"',
            ],
            [
              <code key="fq">FaqQuestion · headingAs / indicator</code>,
              '"h2" | "h3" | "h4" / AccordionIndicator',
              '"h3" / inherits',
            ],
            [
              <code key="fan">FaqAnswer</code>,
              "AccordionPanel props",
              "—",
            ],
            [
              <code key="ff">FaqFooter</code>,
              "HTMLDivElement props",
              "—",
            ],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
