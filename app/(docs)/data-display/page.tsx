import type { Metadata } from "next"
import Link from "next/link"

import { ChartsReferenceDemo } from "@/components/site/data-display/charts-demo"
import { DensityTruncationDemo } from "@/components/site/data-display/density-truncation-demo"
import { KeyValueDemo } from "@/components/site/data-display/key-value-demo"
import { KpiBlocksDemo } from "@/components/site/data-display/kpi-blocks-demo"
import { ResponsivePatternsDemo } from "@/components/site/data-display/responsive-patterns-demo"
import { TablesReferenceDemo } from "@/components/site/data-display/tables-demo"
import { TabularNumeralsDemo } from "@/components/site/data-display/tabular-numerals-demo"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsSubsection,
  DocsTable,
} from "@/components/site/docs-article"

export const metadata: Metadata = {
  title: "Data display — Prometheus",
  description:
    "Live reference for tables, charts, KPI stat blocks, key-value lists, tabular numerals, density, alignment, truncation, and container-driven responsive patterns.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "tabular-numerals", title: "Tabular numerals" },
  { id: "kpi-blocks", title: "KPI & stat blocks" },
  { id: "tables", title: "Tables" },
  { id: "charts", title: "Charts" },
  { id: "key-value", title: "Key-value lists" },
  {
    id: "density-alignment",
    title: "Density & alignment",
    items: [
      { id: "alignment-rules", title: "Alignment rules" },
      { id: "truncation-rules", title: "Truncation & empty values" },
    ],
  },
  { id: "responsive", title: "Responsive patterns" },
  { id: "selection", title: "Choosing a pattern" },
]

const responsiveSnippet = `<div className="@container/panel">
  <div className="grid grid-cols-1 gap-3 @min-[26rem]/panel:grid-cols-3">
    {/* KPI blocks */}
  </div>
  <DataTable
    columns={columns}
    data={rows}
    splits={[
      { host: "service", guest: "p95", breakpoint: 380, width: 84 },
      { host: "region", guest: "status", breakpoint: 470, width: 92, merged: "hidden" },
    ]}
  />
</div>`

export default function DataDisplayPage() {
  return (
    <DocsArticle
      lede="How Prometheus presents numbers, records, tables, and charts — from tabular digits and KPI blocks to density, truncation, and container-driven reflow."
      title="Data display"
      toc={toc}
    >
      <DocsSection id="tabular-numerals" title="Tabular numerals">
        <DocsProse>
          Any number that sits in a column, updates live, or gets compared
          against a neighbour belongs in <code>tabular-nums</code>. Equal digit
          widths lock decimals, separators, and right edges in place as values
          change. Leave running prose on default proportional numerals so body
          copy keeps natural kerning.
        </DocsProse>
        <DocsProse>
          Format through <code>Intl.NumberFormat</code> for currency, percent,
          fixed decimals, and compact notation rather than concatenating units
          by hand. Keep one formatted string in the accessibility tree so a
          screen reader announces a single number even when individual digit
          columns animate.
        </DocsProse>
        <TabularNumeralsDemo />
      </DocsSection>

      <DocsSection id="kpi-blocks" title="KPI & stat blocks">
        <DocsProse>
          A stat block answers one question at a glance: label on top in{" "}
          <code>text-xs text-muted-foreground</code>, primary figure below in{" "}
          <code>text-2xl font-medium tabular-nums</code>, and an optional delta{" "}
          <Link href="/component/badge">Badge</Link> or comparison baseline.
          Keep units smaller and muted beside the figure so the number leads.
          Use the <Link href="/component/data-foundations">Data Foundations</Link>{" "}
          pastels for direction — <code>sage</code> for improvement,{" "}
          <code>terracotta</code> for regression, neutral for flat — and never
          rely on color alone to signal sign.
        </DocsProse>
        <KpiBlocksDemo />
      </DocsSection>

      <DocsSection id="tables" title="Tables">
        <DocsProse>
          Use <Link href="/component/table">DataTable</Link> when people compare
          records across shared attributes. Text and entity labels align to the
          start; quantities, latency, and currency align to the end with{" "}
          <code>tabular-nums</code> so magnitudes scan vertically. Empty cells
          render as a muted em-dash (<code>—</code>), never a stray{" "}
          <code>0</code> or blank hole. Use <code>groupRow</code> when rows
          belong to natural clusters like regions or pipeline stages.
        </DocsProse>
        <TablesReferenceDemo />
      </DocsSection>

      <DocsSection id="charts" title="Charts">
        <DocsProse>
          Match the chart to the domain. Use{" "}
          <Link href="/component/bar-chart">Bar chart</Link> for discrete
          categories — each bar pulls from the accessible{" "}
          <Link href="/component/data-foundations">Data Foundations</Link>{" "}
          pastel order and hatches <code>partial: true</code> values that are
          still accruing. Use{" "}
          <Link href="/component/line-chart">Line chart</Link> for ordered time
          or sequence data — it stays monochrome in foreground ink and breaks
          cleanly on <code>null</code> instead of fabricating a bridge across
          missing periods.
        </DocsProse>
        <DocsProse>
          Pass <code>totals</code> for a one-line takeaway under the title, and
          pass a shared <code>max</code> whenever two charts sit side by side
          for direct comparison. Both charts pair their visual plot with a
          screen-reader table.
        </DocsProse>
        <ChartsReferenceDemo />
      </DocsSection>

      <DocsSection id="key-value" title="Key-value lists">
        <DocsProse>
          Use a semantic description list (<code>&lt;dl&gt;</code>,{" "}
          <code>&lt;dt&gt;</code>, <code>&lt;dd&gt;</code>) for a single
          record&apos;s metadata, receipts, or inspector fields. Choose inline
          split rows inside narrow panels, a two-column grid in detail sheets
          where values should share a left edge, and stacked pairs in summary
          headers. When every row is a navigable destination rather than a
          read-only attribute, reach for{" "}
          <Link href="/component/list">List</Link> so the entire row gets Fluid
          Hover and link semantics.
        </DocsProse>
        <KeyValueDemo />
      </DocsSection>

      <DocsSection id="density-alignment" title="Density & alignment">
        <DocsProse>
          Density sets how much information fits in one scan without losing
          clarity. Prometheus uses three row steps aligned to the 4px rhythm in{" "}
          <Link href="/foundations#space">Foundations</Link>: compact (32px)
          for operational tables and inspectors, default (36px) for{" "}
          <code>DataTable</code>, and comfortable (44px) for{" "}
          <code>ListItem</code> and touch-first lists.
        </DocsProse>
        <DensityTruncationDemo />

        <DocsSubsection id="alignment-rules" title="Alignment rules">
          <DocsTable
            headers={["Data type", "Alignment", "Typography & tokens"]}
            rows={[
              [
                "Labels, names, descriptions",
                "Left (start)",
                <code key="t">text-foreground</code>,
              ],
              [
                "Counts, currency, latency, %",
                "Right (end)",
                <code key="n">text-right tabular-nums</code>,
              ],
              [
                "Short fixed-width dates & codes",
                "Right (end) or start",
                <code key="d">tabular-nums text-muted-foreground</code>,
              ],
              [
                "Status badges & category pills",
                "Left (start)",
                "Badge on Data Foundations wash",
              ],
              [
                "Missing or inapplicable values",
                "Match column",
                <>
                  Muted <code>—</code> (<code>text-muted-foreground</code>)
                </>,
              ],
            ]}
          />
        </DocsSubsection>

        <DocsSubsection
          id="truncation-rules"
          title="Truncation & empty values"
        >
          <DocsProse>
            Always put <code>min-w-0</code> on flex and grid parents before
            applying <code>truncate</code>, or single-line overflow will push
            neighbouring columns off the track. Truncate single-line table cells
            and identifiers with a <Link href="/component/tooltip">Tooltip</Link>{" "}
            exposing the full value; wrap prose, notes, and error messages with{" "}
            <code>text-pretty</code>. For long keys, hashes, or file paths,
            elide the middle so both prefix and distinguishing suffix stay
            legible.
          </DocsProse>
          <DocsProse>
            Pair every data view with its three loading and boundary states:{" "}
            <Link href="/component/skeleton">Skeleton</Link> measured from the
            loaded layout so rows do not jump,{" "}
            <Link href="/component/empty">Empty</Link> with a next action, and{" "}
            <Link href="/component/error">ErrorState</Link> when a fetch fails.
          </DocsProse>
        </DocsSubsection>
      </DocsSection>

      <DocsSection id="responsive" title="Responsive patterns">
        <DocsProse>
          Size data layouts to their container with <code>@container</code>{" "}
          rather than viewport breakpoints alone — the same metric card or table
          might live in a full page, a split pane, or a{" "}
          <Link href="/component/sheet">Sheet</Link>. Drag the handle below, use
          the arrow keys, or pick a preset width to see KPI grids, description
          lists, and <code>DataTable</code> column splits adapt together.
        </DocsProse>
        <ResponsivePatternsDemo />
        <CodeBlock>{responsiveSnippet}</CodeBlock>
      </DocsSection>

      <DocsSection id="selection" title="Choosing a pattern">
        <DocsProse>
          Start from the shape of the data and the decision the reader needs to
          make.
        </DocsProse>
        <DocsTable
          headers={["When you have…", "Reach for", "Key rule"]}
          rows={[
            [
              "1–4 headline figures with trend",
              "KPI stat blocks",
              "One metric per card, tabular-nums, explicit baseline.",
            ],
            [
              "Attributes of a single record",
              "Key-value <dl>",
              "Muted label, foreground value, — for missing fields.",
            ],
            [
              "Short set of navigable rows",
              <Link href="/component/list" key="list">
                List
              </Link>,
              "44px hit target, Fluid Hover, meta hides below 28rem.",
            ],
            [
              "Multi-column records to compare",
              <Link href="/component/table" key="table">
                DataTable
              </Link>,
              "Right-align numbers, declare column splits for narrow panes.",
            ],
            [
              "Discrete category comparison",
              <Link href="/component/bar-chart" key="bar">
                Bar chart
              </Link>,
              "Data Foundations palette order, hatch partial periods.",
            ],
            [
              "Ordered trend over time",
              <Link href="/component/line-chart" key="line">
                Line chart
              </Link>,
              "Monochrome foreground ink, break line on missing values.",
            ],
            [
              "Inline status or series key",
              <Link href="/component/badge" key="badge">
                Badge
              </Link>,
              "Soft pastel wash over local surface, 7:1 text contrast.",
            ],
          ]}
        />
      </DocsSection>
    </DocsArticle>
  )
}
