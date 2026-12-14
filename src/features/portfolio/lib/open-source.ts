import type { OpenSourceEntry, RepoContributions } from "../types/open-source"
import type { Project } from "../types/projects"

/** At most this many pull requests are listed on a card nobody wrote. */
const MAX_LISTED = 4

/** "12.2026", in the time zone GitHub reports. */
export function toMonth(date: string) {
  return `${date.slice(5, 7)}.${date.slice(0, 4)}`
}

/**
 * Puts the counts from GitHub on the written entries, then adds a card for
 * every other repository something was merged into.
 */
export function mergeOpenSource(
  entries: OpenSourceEntry[],
  contributions: RepoContributions[],
  username: string
): Project[] {
  const byRepo = new Map(
    contributions.map((item) => [item.repo.toLowerCase(), item])
  )
  const written = new Set(entries.map(({ repo }) => repo.toLowerCase()))

  const cards = entries
    .filter(({ isHidden }) => !isHidden)
    .map((entry): Project => {
      const stats = byRepo.get(entry.repo.toLowerCase()) ?? entry.fallback
      return {
        id: entry.repo,
        title: entry.title,
        period: { start: stats?.start ?? "", end: stats?.end ?? "" },
        link: getPullRequestsUrl(entry.repo, username),
        skills: stats ? [...entry.skills, stats.label] : entry.skills,
        description: entry.description,
        icon: entry.icon,
        isExpanded: entry.isExpanded,
      }
    })

  const others = contributions
    .filter(({ repo }) => !written.has(repo.toLowerCase()))
    .sort((a, b) => b.count - a.count)
    .map(
      (item): Project => ({
        id: item.repo,
        title: item.repo.split("/")[1],
        period: { start: item.start, end: item.end },
        link: getPullRequestsUrl(item.repo, username),
        skills: [item.label],
        description: [
          escapeMarkdown(item.about ?? ""),
          ...item.pullRequests
            .slice(0, MAX_LISTED)
            .map(
              ({ number, title }) =>
                `- ${escapeMarkdown(title)} ([#${number}](https://github.com/${item.repo}/pull/${number}))`
            ),
        ]
          .filter(Boolean)
          .join("\n"),
      })
    )

  return [...cards, ...others]
}

function getPullRequestsUrl(repo: string, username: string) {
  return `https://github.com/${repo}/pulls?q=is%3Apr+author%3A${username}`
}

/** Text written by other people on GitHub, which may hold HTML or Markdown. */
function escapeMarkdown(text: string) {
  return text.replace(/[\\`*_[\]<>&]/g, "\\$&")
}
