import type { Metadata } from "next"
import Link from "next/link"

import {
  ToastDocsRoot,
  ToastPlaygroundDemo,
  ToastPositionDemo,
  ToastPromiseDemo,
  ToastStackDemo,
  ToastVariantsDemo,
} from "@/app/demos/toast-docs"
import { CodeBlock } from "@/components/site/code-block"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import { getCatalogItem } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Toast — Prometheus",
  description:
    "Base UI toast stack on the surface ladder: a deck that fans out on hover, four variants, optional description, action, and dismiss, swipe to close, and a live region screen readers announce.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "usage", title: "Usage" },
  { id: "variants", title: "Variants" },
  { id: "stacking", title: "Stacking" },
  { id: "position", title: "Position" },
  { id: "promise", title: "Promise" },
  { id: "accessibility", title: "Accessibility" },
  { id: "api", title: "API" },
]

const setupSample = `import { Toaster, ToastProvider } from "@/components/ui/toast"

// app/layout.tsx, inside PrometheusProvider
<ToastProvider>
  {children}
  <Toaster />
</ToastProvider>`

const usageSample = `import { toast } from "@/components/ui/toast"

toast("Draft saved")

toast.success("Invite sent", {
  description: "Ada will get an email with a link to join.",
  action: { label: "Undo", onClick: revokeInvite },
})`

const hookSample = `import { useToastManager } from "@/components/ui/toast"

const { toasts, add, close } = useToastManager()`

export default function ToastPage() {
  const item = getCatalogItem("toast")
  if (!item) return null

  return (
    <DocsArticle lede={item.description} title={item.title} toc={toc}>
      <ToastDocsRoot>
        <DocsSection id="usage" title="Usage">
          <DocsProse>
            A toast reports the result of something a person just did, and
            then gets out of the way. Mount one <code>ToastProvider</code> and
            one <code>Toaster</code> at the root. After that,{" "}
            <code>toast()</code> works from event handlers, server action
            callbacks, and plain modules, with no hook to thread through.
          </DocsProse>
          <CodeBlock>{setupSample}</CodeBlock>
          <DocsProse>
            Try each option below. Toasts close themselves after five seconds,
            wait while the pointer or keyboard focus is on the stack, and can
            be swiped away.
          </DocsProse>
          <ToastPlaygroundDemo />
          <CodeBlock>{usageSample}</CodeBlock>
        </DocsSection>

        <DocsSection id="variants" title="Variants">
          <DocsProse>
            <code>default</code> is plain text for neutral confirmations.{" "}
            <code>success</code> and <code>warning</code> take the sage and
            amber from <Link href="/component/data-foundations">Data
            Foundations</Link>, so their icons clear contrast in light and
            dark. <code>destructive</code> uses the <code>--destructive</code>{" "}
            token and is announced urgently. <code>toast.error</code> is an
            alias for it.
          </DocsProse>
          <ToastVariantsDemo />
        </DocsSection>

        <DocsSection id="stacking" title="Stacking">
          <DocsProse>
            Newer toasts sit in front. Older ones tuck behind, a little
            smaller, and fade out of view so the text never overlaps. Hover or
            focus the stack and it fans out to full size, with auto-dismiss
            paused. Past <code>limit</code> (4 by default), the oldest toast
            leaves.
          </DocsProse>
          <ToastStackDemo />
        </DocsSection>

        <DocsSection id="position" title="Position">
          <DocsProse>
            <code>Toaster</code> takes six positions. Top positions stack
            downward and enter from above, and the swipe direction follows the
            edge the stack sits against. Toasts sit two steps above their
            substrate on the{" "}
            <Link href="/component/elevated">surface ladder</Link>, like a
            menu.
          </DocsProse>
          <ToastPositionDemo />
        </DocsSection>

        <DocsSection id="promise" title="Promise">
          <DocsProse>
            <code>toast.promise</code> shows a loading toast that turns into a
            success or error toast when the promise settles. It does not
            swallow the rejection, so the caller can still handle it.
          </DocsProse>
          <ToastPromiseDemo />
        </DocsSection>

        <DocsSection id="accessibility" title="Accessibility">
          <DocsProse>
            The viewport is an <code>aria-live</code> region labelled
            &quot;Notifications&quot;. Default, success, and warning toasts are
            announced politely, after the current speech. Destructive toasts
            are <code>priority: &quot;high&quot;</code>, so they interrupt.
            Press <kbd>F6</kbd> to move focus into the stack, then Tab to the
            action and dismiss buttons. The dismiss button is labelled and
            always reachable, and toasts pause while focus is inside them.
            Under <code>prefers-reduced-motion</code> the stack stops sliding
            and scaling and cross-fades in 120ms instead. Never put the only
            copy of important information in a toast: it leaves, so errors a
            person must fix belong in the page beside the field.
          </DocsProse>
        </DocsSection>

        <DocsSection id="api" title="API">
          <DocsProse>
            <code>toast(title, options)</code> and its variants return the
            toast id. <code>toast.dismiss(id)</code> closes one toast, or all
            of them with no id.
          </DocsProse>
          <DocsTable
            headers={["Option", "Values", "Default"]}
            rows={[
              [<code key="p">description</code>, "ReactNode", "none"],
              [
                <code key="p">action</code>,
                "{ label, onClick }. Pressing it also dismisses.",
                "none",
              ],
              [<code key="p">dismissible</code>, "boolean", <code key="d">true</code>],
              [
                <code key="p">duration</code>,
                "milliseconds · 0 keeps it until dismissed",
                <code key="d">5000</code>,
              ],
              [<code key="p">id</code>, "string. Reusing an id updates that toast.", "generated"],
              [<code key="p">onClose</code>, "() => void", "none"],
              [<code key="p">onRemove</code>, "() => void, after the exit transition", "none"],
            ]}
          />
          <DocsProse>
            <code>ToastProvider</code> accepts every Base UI provider prop,
            with <code>timeout</code> (5000) and <code>limit</code> (4) as the
            defaults. <code>Toaster</code> accepts <code>position</code> (
            <code>bottom-right</code>) and every viewport prop. For a custom
            list, <code>useToastManager</code> is Base UI&apos;s hook.
          </DocsProse>
          <CodeBlock>{hookSample}</CodeBlock>
        </DocsSection>
      </ToastDocsRoot>
    </DocsArticle>
  )
}
