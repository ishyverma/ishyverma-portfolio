import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"
import { SOCIAL } from "@/features/portfolio/data/social-links"

import { Panel } from "../panel"
import { ContributionTooltip } from "./contribution-tooltip"

const CELL = 11
const PITCH = 14
/** Room for the month names. */
const TOP = 24
const LEVELS = [0, 1, 2, 3, 4]

const formatDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format

export async function GitHubContributions() {
  const days = await getGitHubContributions()
  if (days.length === 0) return null

  // Weeks start on Sunday.
  const offset = new Date(days[0].date).getUTCDay()
  const weeks = Math.ceil((days.length + offset) / 7)
  const width = weeks * PITCH - (PITCH - CELL)
  const height = TOP + 7 * PITCH - (PITCH - CELL)
  const total = days.reduce((sum, { count }) => sum + count, 0)
  const range = `${formatDate(new Date(days[0].date))} – ${formatDate(new Date(days[days.length - 1].date))}`

  // One path per level rather than a node per day. Squares are drawn small, and
  // rounded off by a stroke of the same color.
  const paths = LEVELS.map(() => "")
  days.forEach(({ level }, i) => {
    const x = Math.floor((i + offset) / 7) * PITCH + 2
    const y = TOP + ((i + offset) % 7) * PITCH + 2
    paths[Math.min(level, 4)] += `M${x} ${y}h7v7h-7z`
  })

  return (
    <Panel>
      <h2 className="sr-only">GitHub contributions</h2>

      <figure className="flex flex-col gap-(--u) py-(--u) text-sm/(--u)">
        {/* Scrolls where there is no room, from the most recent weeks. */}
        <div className="no-scrollbar flex h-[calc(var(--u)*5)] flex-row-reverse overflow-x-auto overflow-y-hidden px-(--u)">
          <div className="relative h-fit w-full min-w-2xl">
            <svg
              className="block w-full overflow-visible"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`${total} contributions, ${range}`}
            >
              <g className="fill-current text-[14px]">
                {getMonths(days, offset).map(({ week, name }) => (
                  <text key={week} x={week * PITCH} y="11">
                    {name}
                  </text>
                ))}
              </g>
              {paths.map((d, level) => (
                <path key={level} d={d} {...swatch(level)} />
              ))}
            </svg>
            <ContributionTooltip
              start={days[0].date}
              offset={offset}
              counts={days.map(({ count }) => count)}
              weeks={weeks}
              top={TOP / height}
            />
          </div>
        </div>

        <figcaption className="flex flex-wrap justify-between gap-x-4 px-(--u)">
          <span className="tabular-nums">
            {total} contributions, {range}.{" "}
            <a
              className="link-underline"
              href={SOCIAL.github.href}
              target="_blank"
              rel="noopener"
            >
              GitHub
            </a>
          </span>

          <span className="ml-auto flex items-center gap-0.75" aria-hidden>
            <span className="mr-1">Less</span>
            {LEVELS.map((level) => (
              <svg key={level} width={CELL} height={CELL}>
                <path d="M2 2h7v7h-7z" {...swatch(level)} />
              </svg>
            ))}
            <span className="ml-1">More</span>
          </span>
        </figcaption>
      </figure>
    </Panel>
  )
}

function swatch(level: number) {
  const color = `var(--contribution-${level})`
  return {
    fill: color,
    stroke: color,
    strokeWidth: 4,
    strokeLinejoin: "round" as const,
  }
}

function getMonths(days: { date: string }[], offset: number) {
  const months: { week: number; name: string }[] = []
  days.forEach(({ date }, i) => {
    // Named at the first whole week it starts.
    if (i > 0 && (i + offset) % 7 !== 0) return
    const name = new Date(date).toLocaleString("en", {
      month: "short",
      timeZone: "UTC",
    })
    if (months.at(-1)?.name !== name) {
      months.push({ week: Math.floor((i + offset) / 7), name })
    }
  })
  // Drop a name that would run into the next one, or off the end.
  return months.filter(({ week }, i) => {
    const next = months[i + 1]?.week ?? Math.ceil((days.length + offset) / 7)
    return next - week >= 3
  })
}
