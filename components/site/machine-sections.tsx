import Link from "next/link"

import { MachineDemo } from "@/app/demos/state-machine-docs"
import { DocsProse, DocsSection, DocsSubsection } from "@/components/site/docs-article"
import { machinesFor } from "@/lib/state-machines"

export function statesToc(slug: string) {
  return machinesFor(slug).length ? [{ id: "states", title: "States" }] : []
}

export function MachineSections({ slug }: { slug: string }) {
  const found = machinesFor(slug)
  if (!found.length) return null

  return (
    <DocsSection id="states" title="States">
      <DocsProse>
        Inspect any state, its DOM and ARIA attributes, and the events that move
        between them. The full inventory is on{" "}
        <Link href="/state-machines">State machines</Link>.
      </DocsProse>
      {found.map((machine) => {
        const meta = (
          <p className="text-xs text-muted-foreground">
            Source: <code>{machine.source}</code> · Driven by {machine.drivenBy}.
          </p>
        )
        return found.length > 1 ? (
          <DocsSubsection id={`states-${machine.id}`} key={machine.id} title={machine.title}>
            <DocsProse>{machine.summary}</DocsProse>
            <MachineDemo id={machine.id} slug={slug} />
            {meta}
          </DocsSubsection>
        ) : (
          <div className="flex flex-col gap-4" key={machine.id}>
            <DocsProse>{machine.summary}</DocsProse>
            <MachineDemo id={machine.id} slug={slug} />
            {meta}
          </div>
        )
      })}
    </DocsSection>
  )
}
