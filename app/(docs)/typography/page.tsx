import type { Metadata } from "next"
import Link from "next/link"

import { TypeScalePlayground } from "@/app/demos/typography-docs"
import { CodeBlock } from "@/components/site/code-block"
import { PlaygroundFigure, PlaygroundStage } from "@/components/site/playground"
import {
  DocsArticle,
  DocsProse,
  DocsSection,
  DocsTable,
} from "@/components/site/docs-article"
import {
  formatRatio,
  formatTracking,
  formatTypeScaleCss,
  getLineHeightRatio,
  TYPE_SCALE,
} from "@/components/site/typography/type-scale-data"

export const metadata: Metadata = {
  title: "Typography — Prometheus",
  description:
    "The type ramp as curves: line-height ratio and letter spacing across nine steps, beside live specimens set at their exact size, leading, and tracking.",
}

const toc = [
  { id: "overview", title: "Overview" },
  { id: "scale", title: "Scale" },
  { id: "reference", title: "Reference" },
  { id: "fonts", title: "Fonts" },
  { id: "links", title: "Links" },
  { id: "highlight", title: "Highlight" },
  { id: "tokens", title: "Tokens" },
]

const HIGHLIGHT_USAGE = `<p>
  Leave the rest quiet, but <span className="highlight">mark this</span>.
</p>

<span className="highlight" style={{ "--highlight": "oklch(0.78 0.13 165)" }}>
  Another color
</span>

<p className="highlight-scope">
  Every <mark>mark</mark> in here is highlighted.
</p>`

const HIGHLIGHT_CSS = `.highlight {
  --_highlight: color-mix(in oklab, var(--highlight, oklch(0.88 0.17 95)) 38%, transparent);
  color: inherit;
  margin-inline: -0.3em;
  padding-inline: 0.3em;
  border-radius: 0.35em 0.2em 0.3em 0.25em;
  /* body, then a cap at each end that overlaps it */
  background-image:
    linear-gradient(var(--_highlight), var(--_highlight)),
    linear-gradient(var(--_highlight), var(--_highlight)),
    linear-gradient(var(--_highlight), var(--_highlight));
  background-repeat: no-repeat;
  background-size: 100% 100%, 0.55em 100%, 0.55em 100%;
  background-position: 0 0, 0 0, 100% 0;
  box-decoration-break: clone;
}`

const LINK_USAGE = `<p>
  Start with the <a className="link-body" href="/foundations">type ramp</a>.
</p>

<p className="link-body-scope">
  Every <a href="/a">link</a> in here, <a href="/b">including this one</a>.
</p>`

const LINK_CSS = `.link-body {
  color: inherit;
  text-decoration-line: underline;
  text-decoration-color: color-mix(in oklab, var(--foreground) 32%, transparent);
  text-decoration-thickness: 2px;
  text-underline-offset: 2px;
  word-break: break-word;
}
.link-body:hover {
  color: var(--foreground);
}`

const first = TYPE_SCALE[0]
const last = TYPE_SCALE[TYPE_SCALE.length - 1]

export default function TypographyPage() {
  return (
    <DocsArticle
      lede={`Nine steps from ${first.size}px to ${last.size}px. Line height is loosest in body copy and tightens toward display sizes, while tracking opens slightly at the smallest step and closes as the size grows.`}
      title="Typography"
      toc={toc}
    >
      <DocsSection id="scale" title="Scale">
        <DocsProse>
          Each row is set at its real size, line height, and tracking, and the
          band behind it is exactly one line tall. Hover a row or a point to
          link them. Type your own sample to see every step with your text. The
          ramp lives in <Link href="/foundations#typography">Foundations</Link>;
          this page shows its shape.
        </DocsProse>
        <TypeScalePlayground />
      </DocsSection>
      <DocsSection id="reference" title="Reference">
        <DocsTable
          headers={["Step", "Size / line height", "Ratio", "Tracking", "Role"]}
          rows={TYPE_SCALE.map((step) => [
            <code key="s">{step.className}</code>,
            `${step.size}px / ${step.lineHeight}px`,
            formatRatio(getLineHeightRatio(step)),
            formatTracking(step.tracking, true),
            step.role,
          ])}
        />
      </DocsSection>
      <DocsSection id="fonts" title="Fonts">
        <DocsProse>
          Steps from <code>text-xl</code> up are display steps. They are set in
          the heading font through <code>font-display</code>, Geist Serif by
          default, and follow the Heading font setting. The smaller steps
          inherit the body font, so the specimens above change with the site,
          not with this page.           Body text comes in two weights: regular (400) for
          reading and medium (500) for labels and emphasis. Use the Weight
          option above to compare them. For expressive inline SVG emphasis in
          headings or prose, see{" "}
          <Link href="/component/highlight">Highlight</Link>.
        </DocsProse>
      </DocsSection>
      <DocsSection id="links" title="Links">
        <DocsProse>
          A link in running text keeps the color of the sentence around it and
          is set apart by a 2px underline, offset 2px, drawn at 32% of the
          foreground. On hover the text moves to full foreground. Add{" "}
          <code>link-body</code> to an <code>a</code>, or{" "}
          <code>link-body-scope</code> to a parent to style every link inside
          it. <code>prose</code> already does this. It ships with the{" "}
          <code>typography</code> item.
        </DocsProse>
        <PlaygroundFigure code={LINK_USAGE}>
          <PlaygroundStage className="flex-col gap-6 px-8">
            <p className="max-w-md text-center text-base text-foreground/70 text-balance">
              Start with the{" "}
              <Link className="link-body" href="/foundations#typography">
                type ramp
              </Link>{" "}
              before you add a new size, and keep links inside the sentence.
            </p>
            <p className="max-w-md text-center text-2xl font-medium text-foreground/70 text-balance">
              The same underline holds at{" "}
              <Link className="link-body" href="#scale">
                display sizes
              </Link>
              .
            </p>
          </PlaygroundStage>
        </PlaygroundFigure>
        <CodeBlock>{LINK_CSS}</CodeBlock>
      </DocsSection>
      <DocsSection id="highlight" title="Highlight">
        <DocsProse>
          Mark text with a translucent wash behind it, like a highlighter pen.
          Use <code>highlight</code> on a <code>span</code>, or a{" "}
          <code>mark</code> inside <code>highlight-scope</code> or{" "}
          <code>prose</code>. The color falls back to a warm yellow. Set{" "}
          <code>--highlight</code> to any color to change it. The wash is
          translucent, so the text keeps its own color and the surface shows
          through. The start and end of each stroke overlap the body, so they
          read darker, and a highlight that wraps repeats that on every line.
        </DocsProse>
        <PlaygroundFigure code={HIGHLIGHT_USAGE}>
          <PlaygroundStage className="flex-col gap-6 px-8">
            <p className="max-w-md text-center text-base text-foreground/80 text-balance">
              Pick the one step that carries the page and{" "}
              <mark className="highlight">leave the rest quiet</mark>. Marked
              text should stay short.
            </p>
            <p className="max-w-xs text-center text-2xl font-medium text-foreground/80">
              A longer phrase that{" "}
              <span className="highlight">wraps across more than one line</span>{" "}
              keeps both ends.
            </p>
            <p className="max-w-md text-center text-base text-foreground/80">
              Another color through{" "}
              <span
                className="highlight"
                style={{ "--highlight": "oklch(0.78 0.13 165)" } as React.CSSProperties}
              >
                --highlight
              </span>{" "}
              and{" "}
              <span
                className="highlight"
                style={{ "--highlight": "oklch(0.75 0.14 350)" } as React.CSSProperties}
              >
                another
              </span>
              .
            </p>
          </PlaygroundStage>
        </PlaygroundFigure>
        <CodeBlock>{HIGHLIGHT_CSS}</CodeBlock>
      </DocsSection>
      <DocsSection id="tokens" title="Tokens">
        <DocsProse>
          The chart reads the same ramp that defines these theme variables, so
          the two cannot drift. They ship with the{" "}
          <code>typography</code> item.
        </DocsProse>
        <CodeBlock>{formatTypeScaleCss()}</CodeBlock>
      </DocsSection>
    </DocsArticle>
  )
}
