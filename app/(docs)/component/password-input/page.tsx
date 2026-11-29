import type { Metadata } from "next"
import Link from "next/link"

import {
  PasswordInputOverviewDemo,
  PasswordInputSizeDemo,
  PasswordInputStateDemo,
} from "@/app/demos/password-input-docs"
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
  title: "Password input — Prometheus",
  description:
    "Base UI password field on Input tokens with a staggered left-to-right stretch-and-blur reveal morph, a morphing eyelid-and-pupil toggle, optional pill shape, helper text, and reduced-motion crossfade. Form wires it up as FormPasswordInput.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "reveal", title: "Reveal morph" },
  { id: "state", title: "State" },
  { id: "size", title: "Size" },
  { id: "form", title: "In a form" },
  { id: "api", title: "API" },
]

const formSample = `<Form form={form} onSubmit={signIn}>
  <FormPasswordInput
    autoComplete="current-password"
    description="Use at least 12 characters."
    label="Password"
    name="password"
  />
  <FormSubmit>Sign in</FormSubmit>
</Form>`

export default function PasswordInputPage() {
  const item = getCatalogItem("password-input")
  if (!item) return null

  return (
    <DocsArticle
      lede={item.description}
      title={item.title}
      toc={[...toc, ...statesToc("password-input")]}
    >
      <DocsSection id="reveal" title="Reveal morph">
        <DocsProse>
          Toggling visibility runs a left-to-right cascading wave that
          horizontally stretches and blurs each masked dot into its character
          (and back on hide), sliding glyphs smoothly into their natural widths
          without any vertical movement. At the same time, the eyelid flips
          vertically as the lashes retract and the pupil scales in. Under{" "}
          <code>prefers-reduced-motion</code>, the field swaps immediately with
          a short opacity crossfade.
        </DocsProse>
        <PasswordInputOverviewDemo />
      </DocsSection>

      <DocsSection id="state" title="State">
        <DocsProse>
          The native <code>&lt;input&gt;</code> stays the source of truth for
          typing, paste, caret position, selection, and password managers; the
          morph layer mounts as an <code>aria-hidden</code> overlay only during
          the transition and cancels immediately if you type mid-wave. Clicking
          the toggle preserves input focus and caret selection.{" "}
          <code>invalid</code> sets <code>aria-invalid</code> and turns the edge
          destructive; <code>readOnly</code> keeps the toggle usable so secrets
          can still be inspected; <code>disabled</code> locks both input and
          toggle.
        </DocsProse>
        <PasswordInputStateDemo />
      </DocsSection>

      <DocsSection id="size" title="Size">
        <DocsProse>
          Heights follow the{" "}
          <Link href="/foundations#controls">control sizes</Link> so a password
          field lines up with <Link href="/component/input">Input</Link> and{" "}
          <Link href="/component/button">Button</Link> of the same size. Text
          stays 16px below <code>md</code> so iOS does not zoom on focus.
        </DocsProse>
        <PasswordInputSizeDemo />
      </DocsSection>

      <DocsSection id="form" title="In a form">
        <DocsProse>
          Inside <Link href="/component/form">Form</Link>, use{" "}
          <code>FormPasswordInput</code>. It registers the field, links the
          label, sets <code>invalid</code> from the schema, points{" "}
          <code>aria-describedby</code> at the description and error, and turns
          read-only while the form submits.
        </DocsProse>
        <CodeBlock>{formSample}</CodeBlock>
      </DocsSection>

      <DocsSection id="api" title="API">
        <DocsProse>
          Accepts every Base UI <code>Input</code> prop (except{" "}
          <code>type</code>), plus:
        </DocsProse>
        <DocsTable
          headers={["Prop", "Values", "Default"]}
          rows={[
            [<code key="p">variant</code>, "default · filled", <code key="d">default</code>],
            [<code key="p">size</code>, "sm · default · lg", <code key="d">default</code>],
            [<code key="p">pill</code>, "boolean", <code key="d">false</code>],
            [<code key="p">label</code>, "ReactNode", "—"],
            [<code key="p">labelAside</code>, "ReactNode", "—"],
            [<code key="p">helperText</code>, "ReactNode", "—"],
            [<code key="p">start</code>, "ReactNode", "—"],
            [<code key="p">visible</code>, "boolean (controlled)", "—"],
            [<code key="p">defaultVisible</code>, "boolean", <code key="d">false</code>],
            [<code key="p">onVisibleChange</code>, "(visible: boolean) => void", "—"],
            [<code key="p">invalid</code>, "boolean", <code key="d">false</code>],
            [<code key="p">stagger</code>, "number (ms)", "auto (~360ms wave)"],
            [<code key="p">duration</code>, "number (ms)", <code key="d">190</code>],
          ]}
        />
        <DocsProse>
          <code>className</code> lands on the bordered box so width and spacing
          classes size the whole control. <code>ref</code>, <code>id</code>, and
          every native attribute reach the <code>&lt;input&gt;</code>.{" "}
          <code>helperText</code> sits right-aligned in the label row and is
          linked to the input through <code>aria-describedby</code>.
        </DocsProse>
      </DocsSection>

      <MachineSections slug="password-input" />
    </DocsArticle>
  )
}
