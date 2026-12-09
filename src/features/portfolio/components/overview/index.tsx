import { addQueryParams } from "@/utils/url"
import { MapPinIcon } from "lucide-react"

import { UTM_PARAMS } from "@/config/site"
import { SOCIAL_ICONS } from "@/features/portfolio/components/social-link-icons"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

import { Panel, PanelContent } from "../panel"
import { CurrentLocalTime } from "./current-local-time"
import { EmailItem } from "./email-item"
import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"
import { JobItem } from "./job-item"

/** Two columns from md: the second starts where the blog's and footer's do. */
export function Overview() {
  return (
    <Panel>
      <h2 className="sr-only">Overview</h2>

      <PanelContent className="grid gap-y-(--u) md:grid-flow-col md:grid-cols-[calc(var(--cell)*8)_1fr] md:grid-rows-3">
        {USER.jobs.map((job, index) => (
          <JobItem
            key={index}
            title={job.title}
            company={job.company}
            website={job.website}
            experienceId={job.experienceId}
          />
        ))}

        <IntroItem>
          <IntroItemIcon>
            <MapPinIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(USER.address)}`}
              aria-label={`Location: ${USER.address}`}
            >
              {USER.address}
            </IntroItemLink>
            <span className="mx-2" aria-hidden>
              ·
            </span>
            <CurrentLocalTime timeZone={USER.timeZone} />
          </IntroItemContent>
        </IntroItem>

        <EmailItem emailB64={USER.emailB64} />

        {SOCIAL_LINKS.map(({ name, title, href }) => (
          <IntroItem key={name}>
            <IntroItemIcon>{SOCIAL_ICONS[name]}</IntroItemIcon>
            <IntroItemContent>
              <IntroItemLink href={addQueryParams(href, UTM_PARAMS)}>
                {title}
              </IntroItemLink>
            </IntroItemContent>
          </IntroItem>
        ))}
      </PanelContent>
    </Panel>
  )
}
