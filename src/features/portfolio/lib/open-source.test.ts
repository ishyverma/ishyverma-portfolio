import { describe, expect, it } from "vitest"

import type { RepoContributions } from "../types/open-source"
import { mergeOpenSource, toMonth } from "./open-source"

const meshery: RepoContributions = {
  repo: "meshery/meshery",
  count: 4,
  label: "4 merged PRs",
  start: "12.2026",
  end: "12.2026",
  about: "Cloud native <manager>",
  pullRequests: [{ number: 7, title: "fix `x`" }],
}

describe("mergeOpenSource", () => {
  it("puts the count on a written entry, whatever the case of its name", () => {
    const [card, ...rest] = mergeOpenSource(
      [{ title: "Meshery", repo: "Meshery/meshery", skills: ["React"] }],
      [meshery],
      "me"
    )
    expect(card.skills).toEqual(["React", "4 merged PRs"])
    expect(rest).toEqual([])
  })

  it("adds a card for a repository without an entry", () => {
    const [card] = mergeOpenSource([], [meshery], "me")
    expect(card.title).toBe("meshery")
    expect(card.description).toBe(
      "Cloud native \\<manager\\>\n- fix \\`x\\` ([#7](https://github.com/meshery/meshery/pull/7))"
    )
  })

  it("leaves out a hidden repository", () => {
    expect(
      mergeOpenSource(
        [
          {
            title: "Meshery",
            repo: "meshery/meshery",
            skills: [],
            isHidden: true,
          },
        ],
        [meshery],
        "me"
      )
    ).toEqual([])
  })

  it("uses the fallback without GitHub", () => {
    const fallback = { label: "2 merged PRs", start: "11.2026", end: "12.2026" }
    const [card] = mergeOpenSource(
      [{ title: "A", repo: "a/a", skills: [], fallback }],
      [],
      "me"
    )
    expect(card.skills).toEqual(["2 merged PRs"])
    expect(card.period).toEqual({ start: "11.2026", end: "12.2026" })
  })
})

describe("toMonth", () => {
  it("formats a date", () => {
    expect(toMonth("2026-12-10T19:00:14Z")).toBe("12.2026")
  })
})
