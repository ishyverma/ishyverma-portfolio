import "server-only"

import { unstable_cache } from "next/cache"
import { z } from "zod"

import { GITHUB_USERNAME } from "@/config/site"

import { toMonth } from "../lib/open-source"
import type { RepoContributions } from "../types/open-source"

const pullRequestsSchema = z.object({
  items: z.array(
    z.object({
      number: z.number(),
      title: z.string(),
      repository_url: z.string(),
      pull_request: z.object({ merged_at: z.string() }),
    })
  ),
})

const commitsSchema = z.object({
  total_count: z.number(),
  items: z.array(
    z.object({
      commit: z.object({ committer: z.object({ date: z.string() }) }),
    })
  ),
})

const repoSchema = z.object({ description: z.string().nullable() })

/**
 * Work merged into other people's repositories. `repos` are those with an
 * entry of their own: some, like Graphify, land pull requests as commits and
 * close them, so without a merged one their commits are counted instead.
 */
export async function getMergedContributions(
  repos: string[]
): Promise<RepoContributions[]> {
  try {
    return await getCached(GITHUB_USERNAME, [...repos].sort())
  } catch (error) {
    console.error("GitHub contributions are unavailable", error)
    return []
  }
}

// It throws rather than return nothing, so that a failure isn't cached.
const getCached = unstable_cache(
  async (username: string, repos: string[]): Promise<RepoContributions[]> => {
    const { items } = pullRequestsSchema.parse(
      await github("/search/issues", {
        q: `author:${username} is:pr is:merged is:public -user:${username}`,
        sort: "created",
        per_page: "100",
      })
    )

    const byRepo = Map.groupBy(items, ({ repository_url }) =>
      repository_url.split("/").slice(-2).join("/")
    )
    const written = new Set(repos.map((repo) => repo.toLowerCase()))
    const merged = new Set([...byRepo.keys()].map((repo) => repo.toLowerCase()))

    const fromPullRequests = [...byRepo].map(
      async ([repo, pullRequests]): Promise<RepoContributions> => ({
        repo,
        count: pullRequests.length,
        label: `${pullRequests.length} merged ${pullRequests.length === 1 ? "PR" : "PRs"}`,
        ...getPeriod(pullRequests.map((item) => item.pull_request.merged_at)),
        about: written.has(repo.toLowerCase())
          ? undefined
          : await getAbout(repo),
        pullRequests: pullRequests.map(({ number, title }) => ({
          number,
          title,
        })),
      })
    )

    const fromCommits = repos
      .filter((repo) => !merged.has(repo.toLowerCase()))
      .map(async (repo): Promise<RepoContributions | null> => {
        const commits = commitsSchema.parse(
          await github("/search/commits", {
            q: `author:${username} repo:${repo}`,
            per_page: "100",
          })
        )
        if (commits.items.length === 0) return null
        return {
          repo,
          count: commits.total_count,
          label: `${commits.total_count} merged ${commits.total_count === 1 ? "commit" : "commits"}`,
          ...getPeriod(commits.items.map((item) => item.commit.committer.date)),
          pullRequests: [],
        }
      })

    const all = await Promise.all([...fromPullRequests, ...fromCommits])
    return all.filter((item) => item !== null)
  },
  ["github-merged"],
  { revalidate: 3600 }
)

/** Only a nicety, and its rate limit is the first to run out. */
async function getAbout(repo: string) {
  try {
    const { description } = repoSchema.parse(await github(`/repos/${repo}`))
    return description ?? undefined
  } catch {
    return undefined
  }
}

function getPeriod(dates: string[]) {
  const sorted = [...dates].sort()
  return { start: toMonth(sorted[0]), end: toMonth(sorted[sorted.length - 1]) }
}

async function github(path: string, params: Record<string, string> = {}) {
  // Works without a token, which only raises the rate limit.
  const token = process.env.GITHUB_TOKEN
  const response = await fetch(
    `https://api.github.com${path}?${new URLSearchParams(params)}`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    }
  )
  if (!response.ok) throw new Error(`GitHub: ${response.status} for ${path}`)
  return response.json()
}
