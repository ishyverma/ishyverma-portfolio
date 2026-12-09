import type { Metadata } from "next"
import { DatabaseZapIcon, GitMergeIcon, MapPinIcon } from "lucide-react"

import { SITE_OPEN_GRAPH } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { IconTile } from "@/components/ui/icon-tile"
import { Tag } from "@/components/ui/tag"
import { BrandMark } from "@/components/brand-mark"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { GLYPHS } from "@/features/ascii/glyphs"
import { FlowerSpecimens } from "@/features/design-system/flower-specimens"
import { GlassDemos } from "@/features/design-system/glass-demos"
import { MotionDemos } from "@/features/design-system/motion-demos"
import { Swatches, Themes } from "@/features/design-system/swatches"
import {
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "@/features/portfolio/components/panel"
import { USER } from "@/features/portfolio/data/user"

const title = "Design system"
const description =
  "The parts this site is made of: ASCII flowers, liquid glass, color, type, spacing and motion, all live."
const path = "/design-system"
const ogImage = `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    type: "website",
    url: path,
    title,
    description,
    images: { url: ogImage, width: 1200, height: 630, alt: title },
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage],
  },
}

const TYPE = [
  {
    name: "Geist Pixel",
    use: "The name",
    sample: USER.firstName.toUpperCase(),
    className: "font-pixel text-5xl/none font-medium",
  },
  {
    name: "Bricolage Grotesque",
    use: "Headings",
    sample: "Systems that don't lose work",
    className: "font-heading text-3xl/tight font-bold tracking-tight",
  },
  {
    name: "Instrument Sans",
    use: "Reading",
    sample: "Crashed runs resume on another worker.",
    className: "text-lg/normal",
  },
  {
    name: "Paper Mono",
    use: "Labels and code",
    sample: "SELECT ... FOR UPDATE SKIP LOCKED",
    className: "font-mono text-base/normal",
  },
  {
    name: "Caveat",
    use: "Asides",
    sample: "my name is",
    className: "font-handwritten text-3xl/none",
  },
]

const SPACING = [
  { name: "u / 2", width: "calc(var(--u) / 2)", use: "Inside a row" },
  { name: "u", width: "var(--u)", use: "Text lines, page edges, gaps" },
  { name: "cell", width: "var(--cell)", use: "Between sections" },
  { name: "cell × 8", width: "calc(var(--cell) * 8)", use: "Half the page" },
]

export default function Page() {
  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          { name: "Home", href: "/" },
          { name: title, href: path },
        ])}
      />

      <PageHeading>
        <PageHeadingTagline>Design system</PageHeadingTagline>
        <PageHeadingTitle>The parts this site is made of.</PageHeadingTitle>
      </PageHeading>

      <div className="flex flex-col gap-(--cell) pt-(--cell)">
        <Section id="ascii" title="ASCII">
          <p>
            Flowers are drawn in WebGL, then set in type. Move the cursor over
            them: they turn to face it, and the letters make way.
          </p>
          <FlowerSpecimens />

          <h3 className="text-sm/(--u) font-medium">
            Glyphs, from the edge of a shape to its brightest part
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {[...GLYPHS].map((glyph) => (
              <li
                key={glyph}
                className="glass-surface grid size-11 place-items-center rounded-xl text-lg font-bold"
              >
                {glyph}
              </li>
            ))}
          </ul>
          <p>
            The sunlight and the glowing tiles behind this page are drawn live
            too. Every scene waits until the page has loaded.
          </p>
        </Section>

        <Section id="glass" title="Liquid glass">
          <p>Anything you can press is glass. Press and drag a button.</p>
          <GlassDemos />
        </Section>

        <Section id="color" title="Color">
          <Themes />
          <Swatches />
        </Section>

        <Section id="type" title="Type">
          <dl className="flex flex-col gap-(--u)">
            {TYPE.map(({ name, use, sample, className }) => (
              <div
                key={name}
                className="grid items-baseline gap-x-(--u) gap-y-1 sm:grid-cols-[calc(var(--cell)*4-var(--u))_1fr]"
              >
                <dt className="text-sm/(--u)">
                  <span className="block font-medium">{name}</span>
                  {use}
                </dt>
                <dd className={className}>{sample}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="spacing" title="Spacing">
          <p>Everything is a step of 24 pixels, called u, or of two: a cell.</p>
          <dl className="flex flex-col gap-3">
            {SPACING.map(({ name, width, use }) => (
              <div
                key={name}
                className="grid items-center gap-x-(--u) sm:grid-cols-[calc(var(--cell)*4-var(--u))_1fr]"
              >
                <dt className="text-sm/(--u)">
                  <span className="font-mono font-semibold">{name}</span>
                  <span className="block">{use}</span>
                </dt>
                <dd
                  className="h-6 max-w-full rounded-md bg-primary"
                  style={{ width }}
                />
              </div>
            ))}
          </dl>
        </Section>

        <Section id="motion" title="Motion">
          <p>
            Springs, so that anything can be interrupted. Press one to play it.
            With reduced motion turned on, nothing moves.
          </p>
          <MotionDemos />
        </Section>

        <Section id="details" title="Details">
          <div className="grid gap-(--u) sm:grid-cols-3">
            <div>
              <h3 className="mb-2 text-sm/(--u) font-medium">Mark</h3>
              <BrandMark className="h-10 text-foreground" />
            </div>
            <div>
              <h3 className="mb-2 text-sm/(--u) font-medium">Icon tile</h3>
              <div className="flex gap-2">
                <IconTile>
                  <MapPinIcon />
                </IconTile>
                <IconTile>
                  <DatabaseZapIcon />
                </IconTile>
                <IconTile>
                  <GitMergeIcon />
                </IconTile>
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-sm/(--u) font-medium">Tag</h3>
              <div className="flex flex-wrap gap-1.5">
                <Tag>TypeScript</Tag>
                <Tag>Postgres</Tag>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </>
  )
}

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <Panel id={id}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${id}`}>{title}</a>
        </PanelTitle>
      </PanelHeader>
      <PanelContent className="flex flex-col gap-(--u) pt-2">
        {children}
      </PanelContent>
    </Panel>
  )
}
