/** A repository contributed to. Its counts and dates come from GitHub. */
export type OpenSourceEntry = {
  title: string
  /** "owner/name" on GitHub. */
  repo: string
  skills: string[]
  description?: string
  icon?: React.ReactElement
  isExpanded?: boolean
  isHidden?: boolean
  /** Shown when GitHub can't be reached. */
  fallback?: Contributions
}

export type Contributions = {
  /** Such as "4 merged PRs". */
  label: string
  /** "MM.YYYY" */
  start: string
  end: string
}

/** What GitHub knows about the work merged into a repository. */
export type RepoContributions = Contributions & {
  repo: string
  count: number
  /** Only for repositories that have no entry of their own. */
  about?: string
  pullRequests: { number: number; title: string }[]
}
