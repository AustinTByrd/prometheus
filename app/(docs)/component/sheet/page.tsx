import type { Metadata } from "next"

import { SheetDragHandleDemo } from "@/app/demos/sheet-docs"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { MachineSections, statesToc } from "@/components/site/machine-sections"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Sheet — Prometheus",
  description:
    "Base UI sheet that lifts four surface steps off its substrate, inset 8px from the window edge with smooth corners all round and an optional cursor-following drag handle.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "drag-handle", title: "Drag handle" },
  { id: "api", title: "API" },
  ...statesToc("sheet"),
]

export default function SheetPage() {
  const item = getCatalogItem("sheet")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="drag-handle" title="Drag handle">
        <DocsProse>
          Add <code>resizable</code> or <code>showDragHandle</code> to{" "}
          <code>SheetContent</code> to place a cursor-following grip along the
          sheet&apos;s inner free edge. On fine pointers, the grip rests
          centered and glides smoothly under the cursor on hover and drag,
          clamped inside the edge corners. On touch and coarse pointers it stays
          fixed and centered. Under <code>prefers-reduced-motion: reduce</code>,
          the indicator snaps directly without trailing motion.
        </DocsProse>
        <DocsProse>
          With <code>resizable</code>, dragging resizes the sheet between{" "}
          <code>minSize</code> and <code>maxSize</code> with rubber-band
          resistance past the bounds; double-click resets to{" "}
          <code>defaultSize</code>. Focusing the handle enables keyboard
          resizing with arrow keys (<code>Shift</code> for 8px steps),{" "}
          <code>Home</code>, <code>End</code>, and <code>Enter</code> to reset.
          With <code>showDragHandle</code> alone, pulling toward the docked edge
          dismisses the sheet and pressing <code>Enter</code> or{" "}
          <code>Space</code> closes it.
        </DocsProse>
        <SheetDragHandleDemo />
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsProse>
          Drag handle props on <code>SheetContent</code>. The handle renders
          automatically when <code>resizable</code> or{" "}
          <code>showDragHandle</code> is set; <code>SheetDragHandle</code> is
          also exported for custom layouts.
        </DocsProse>
        <DocsTable
          headers={["Prop", "Type", "Default"]}
          rows={[
            [
              <code key="p">side</code>,
              <code key="t">
                &quot;top&quot; | &quot;right&quot; | &quot;bottom&quot; |
                &quot;left&quot;
              </code>,
              <code key="d">&quot;right&quot;</code>,
            ],
            [
              <code key="p">resizable</code>,
              <code key="t">boolean</code>,
              <code key="d">false</code>,
            ],
            [
              <code key="p">showDragHandle</code>,
              <code key="t">boolean</code>,
              <code key="d">resizable</code>,
            ],
            [
              <code key="p">defaultSize</code>,
              <code key="t">number</code>,
              <code key="d">384 / 320</code>,
            ],
            [
              <code key="p">minSize</code>,
              <code key="t">number</code>,
              <code key="d">280 / 180</code>,
            ],
            [
              <code key="p">maxSize</code>,
              <code key="t">number</code>,
              <code key="d">680 / 560</code>,
            ],
            [
              <code key="p">onSizeChange</code>,
              <code key="t">(size: number) =&gt; void</code>,
              <code key="d">—</code>,
            ],
            [
              <code key="p">showCloseButton</code>,
              <code key="t">boolean</code>,
              <code key="d">true</code>,
            ],
          ]}
        />
      </DocsSection>

      <MachineSections slug="sheet" />
    </DocsArticle>
  )
}
