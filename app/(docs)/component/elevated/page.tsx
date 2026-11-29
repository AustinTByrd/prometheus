import * as React from "react"
import type { Metadata } from "next"
import Link from "next/link"

import {
  AttentionExplorerDemo,
  AttentionStackDemo,
} from "@/app/demos/attention-layering-docs"
import {
  SurfacesElevatedDemo,
  SurfacesInviteDemo,
  SurfacesLevelsDemo,
  SurfacesProblemDemo,
  SurfacesSubstrateDemo,
  SurfacesTokensDemo,
} from "@/app/demos/surfaces-docs"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsSubsection,
  DocsTable,
} from "@/components/site/docs-article"
import { ATTENTION_LAYERS } from "@/lib/attention-layers"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Surfaces — Prometheus",
  description:
    "Eight nested surface levels and layering rules. Overlays read their substrate, lift in light and dark mode, and guide attention across canvas, tooltips, drawers, and modal dialogs.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "problem", title: "The problem" },
  {
    id: "solution",
    title: "The solution",
    items: [
      { id: "tokens", title: "Tokens" },
      { id: "substrate", title: "Substrate" },
      { id: "elevated", title: "Elevated" },
      { id: "levels", title: "Move through levels" },
    ],
  },
  {
    id: "attention",
    title: "Attention and focus",
    items: [
      { id: "the-stack", title: "The stack" },
      { id: "attention-explorer", title: "Guiding attention" },
    ],
  },
  {
    id: "examples",
    title: "Examples",
    items: [{ id: "invite-dialog", title: "Invite dialog" }],
  },
]

export default function SurfacesPage() {
  const item = getCatalogItem("elevated")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <DocsSection id="problem" title="The problem">
        <DocsProse>
          Light mode uses shadow behind white surfaces to show elevation. Dark
          mode uses progressively lighter backgrounds instead.
        </DocsProse>
        <DocsProse>
          Traditional components ship a fixed background. A dropdown often lands
          on the same color as the dialog it sits in. That makes your interface
          look like this:
        </DocsProse>
        <SurfacesProblemDemo />
      </DocsSection>
      <DocsSection id="solution" title="The solution">
        <DocsProse>
          Three pieces: tokens, substrate context, and the primitive.
        </DocsProse>

        <div className="flex flex-col gap-10">
          <DocsSubsection id="tokens" title="Tokens">
            <DocsProse>
              Eight bg/shadow pairs. Light mode flattens to white after step 2
              (shadow alone carries elevation). Dark mode keeps adding lighter
              fills plus a layered shadow recipe.
            </DocsProse>
            <SurfacesTokensDemo />
          </DocsSubsection>

          <DocsSubsection id="substrate" title="Substrate">
            <DocsProse>
              Each container knows its own level and tells whatever opens inside.
              A menu on the page and the same menu inside a dialog both end up at
              the right depth, without anything passed between them.
            </DocsProse>
            <SurfacesSubstrateDemo />
          </DocsSubsection>

          <DocsSubsection id="elevated" title="Elevated">
            <DocsProse>
              Wrap a panel and the background settles at the level it belongs to.
              The shadow doesn&apos;t change, so a popover still reads as a
              popover three layers down.
            </DocsProse>
            <SurfacesElevatedDemo />
          </DocsSubsection>

          <DocsSubsection id="levels" title="Move through levels">
            <DocsProse>
              Drag both knobs to choose which slice of the ladder to nest. Each
              layer lifts a single step off the one it sits in — whether you span
              two levels or all eight.
            </DocsProse>
            <SurfacesLevelsDemo />
          </DocsSubsection>
        </div>
      </DocsSection>

      <DocsSection id="attention" title="Attention and focus">
        <DocsProse>
          Elevation does more than keep nested panels legible — it decides how
          much of the page gives way. Each step up the stack trades background
          context for focus, from an undimmed hover hint to a side-by-side
          drawer to a modal dialog behind a scrim.
        </DocsProse>

        <div className="flex flex-col gap-10">
          <DocsSubsection id="the-stack" title="The stack">
            <DocsProse>
              Four attention tiers cover most product flows. Pick the lowest
              layer that fits the task: reach for a modal only when the
              background must become inert until a person decides.
            </DocsProse>
            <AttentionStackDemo />
            <DocsTable
              headers={["Layer", "Surface", "Shadow", "Focus & backdrop", "Components"]}
              rows={ATTENTION_LAYERS.map((layer) => [
                <span className="font-medium text-foreground" key="label">
                  {layer.label}
                </span>,
                <code className="whitespace-nowrap" key="surface">
                  surface-{layer.surfaceLevel}
                  {layer.offset > 0 ? ` (${layer.offsetLabel})` : ""}
                </code>,
                <code className="whitespace-nowrap" key="shadow">
                  {layer.shadowLabel}
                </code>,
                layer.focusBackdropSummary,
                <span className="flex flex-wrap gap-x-1.5 gap-y-0.5" key="comp">
                  {layer.components.map((component, idx) => (
                    <React.Fragment key={component.href}>
                      {idx > 0 ? <span className="text-muted-foreground">·</span> : null}
                      <Link
                        className="underline decoration-foreground/35 underline-offset-3 hover:text-foreground"
                        href={component.href}
                      >
                        {component.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </span>,
              ])}
            />
          </DocsSubsection>

          <DocsSubsection id="attention-explorer" title="Guiding attention">
            <DocsProse>
              Step through the layers below or click directly inside the
              workspace. Hover hints leave the canvas untouched. A non-modal
              drawer shifts and softens the page beside it so you can still
              switch items, while nested controls inside the drawer climb
              another two steps. A modal dialog puts a scrim over everything
              behind it and traps focus until dismissed.
            </DocsProse>
            <AttentionExplorerDemo />
            <DocsProse>
              Under <code>prefers-reduced-motion</code>, every layer keeps its
              surface fill, shadow weight, scrim opacity, and focus order.
              Spatial travel and 3D depth tilt drop away in favor of{" "}
              <code>duration.instant</code> fades.
            </DocsProse>
          </DocsSubsection>
        </div>
      </DocsSection>

      <DocsSection id="examples" title="Examples">
        <DocsSubsection id="invite-dialog" title="Invite dialog">
          <DocsProse>
            Dialog at surface 5, role picker at surface 7 — no props passed
            between them.
          </DocsProse>
          <SurfacesInviteDemo />
        </DocsSubsection>
      </DocsSection>
    </DocsArticle>
  )
}
