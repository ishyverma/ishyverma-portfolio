import { addQueryParams } from "@/utils/url"
import { BoxIcon, InfinityIcon, LinkIcon } from "lucide-react"

import { UTM_PARAMS } from "@/config/site"
import {
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { IconTile } from "@/components/ui/icon-tile"
import { Tag } from "@/components/ui/tag"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Collapsible,
  CollapsibleChevronsUpDownIcon,
} from "@/components/collapsible-animated"
import { Markdown } from "@/components/markdown"

import type { Project } from "../../types/projects"
import { ProjectVideoInline, ProjectVideoPreview } from "./project-video"

export function ProjectItem({
  className,
  project,
}: {
  className?: string
  project: Project
}) {
  const { start, end } = project.period
  const isOngoing = !end
  const isSinglePeriod = end === start

  // Only the title is the trigger (accordion pattern); its overlay keeps the
  // whole row clickable, while the project link sits above it.
  const row = (
    <div className="relative flex items-center hover:bg-accent-muted">
      <IconTile className="mx-(--u)">{project.icon ?? <BoxIcon />}</IconTile>

      <div className="flex flex-1 items-center gap-2 py-[calc(var(--u)/2)] pr-(--u)">
        <div className="flex-1">
          <h3 className="text-lg/(--u) font-semibold text-balance">
            <CollapsibleTrigger className="text-left">
              <span className="absolute inset-0" aria-hidden />
              {project.title}
            </CollapsibleTrigger>
          </h3>

          <dl className="text-sm/(--u) text-muted-foreground">
            <dt className="sr-only">Period</dt>
            <dd className="flex items-center gap-0.5">
              <span>{start}</span>
              {!isSinglePeriod && (
                <>
                  <span className="font-mono">—</span>
                  {isOngoing ? (
                    <InfinityIcon
                      className="size-4.5 translate-y-[0.5px]"
                      aria-label="Present"
                    />
                  ) : (
                    <span>{end}</span>
                  )}
                </>
              )}
            </dd>
          </dl>
        </div>

        <Tooltip>
          <TooltipTrigger
            render={
              <a
                className="relative flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 hover:text-foreground"
                href={addQueryParams(project.link, UTM_PARAMS)}
                target="_blank"
                rel="noopener"
                aria-label="Open project"
              >
                <LinkIcon className="pointer-events-none size-4" />
              </a>
            }
          />
          <TooltipContent>Open project</TooltipContent>
        </Tooltip>

        <div className="shrink-0 text-muted-foreground [&_svg]:size-4">
          <CollapsibleChevronsUpDownIcon />
        </div>
      </div>
    </div>
  )

  return (
    <Collapsible className={className} defaultOpen={project.isExpanded}>
      {project.video ? (
        <ProjectVideoPreview src={project.video} title={project.title}>
          {row}
        </ProjectVideoPreview>
      ) : (
        row
      )}

      <CollapsibleContent className="overflow-hidden">
        <div className="space-y-(--u) p-(--u) sm:pt-0 sm:pl-[calc(var(--u)*3)]">
          {project.description && (
            <div className="typeset typeset-description">
              <Markdown>{project.description}</Markdown>
            </div>
          )}

          {project.video && (
            <ProjectVideoInline src={project.video} title={project.title} />
          )}

          {project.skills.length > 0 && (
            <ul className="flex flex-wrap gap-x-1.5">
              {project.skills.map((skill, index) => (
                <li key={index} className="flex h-(--u) items-center">
                  <Tag>{skill}</Tag>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
