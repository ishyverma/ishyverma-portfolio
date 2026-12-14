import type { Metadata } from "next"
import type { ProfilePage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { SITE_OPEN_GRAPH } from "@/config/site"
import { JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { Blog } from "@/features/portfolio/components/blog"
import { Education } from "@/features/portfolio/components/education"
import { Experiences } from "@/features/portfolio/components/experiences"
import { GitHubContributions } from "@/features/portfolio/components/github-contributions"
import { Hello } from "@/features/portfolio/components/hello"
import { Hero } from "@/features/portfolio/components/hero"
import { OpenSource } from "@/features/portfolio/components/open-source"
import { Overview } from "@/features/portfolio/components/overview"
import { Projects } from "@/features/portfolio/components/projects"
import { TechStack } from "@/features/portfolio/components/tech-stack"
import { USER } from "@/features/portfolio/data/user"

// How soon an edit in Notion can show up.
export const revalidate = 300

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss",
      "text/plain": "/llms.txt",
    },
  },
  openGraph: {
    ...SITE_OPEN_GRAPH,
  },
}

export default function HomePage() {
  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd()} />

      <div className="[--separator-height:var(--cell)] **:data-[slot=panel]:scroll-mt-[calc(var(--header-height)+var(--separator-height))]">
        <Hero />
        <div className="quiet mx-auto enter enter-delay-310 md:max-w-3xl">
          <Separator />

          <Overview />
          <GitHubContributions />
          <Separator />

          <Hello />
          <Separator />

          <Experiences />
          <Separator />

          <Projects />
          <Separator />

          <OpenSource />
          <Separator />

          <TechStack />
          <Separator />

          <Education />
          <Separator />

          <Blog />
        </div>
      </div>
    </>
  )
}

function getProfilePageJsonLd(): WithContext<ProfilePage> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": absoluteUrl("/"),
    dateCreated: new Date(USER.dateCreated).toISOString(),
    dateModified: new Date().toISOString(),
    // Reference the Person defined in the WebSite node (rendered globally in
    // the root layout) so both blocks resolve to the same entity.
    mainEntity: { "@id": JSON_LD_ID.person },
  }
}

function Separator() {
  return <div className="h-(--separator-height)" />
}
