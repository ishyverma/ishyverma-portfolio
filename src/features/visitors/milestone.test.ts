import { describe, expect, it } from "vitest"

import { getMilestone } from "./milestone"

describe("getMilestone", () => {
  it.each([
    [0, null],
    [99, null],
    [100, 100],
    [249, 100],
    [250, 250],
    [999, 500],
    [1000, 1000],
    [12_345, 10_000],
  ])("rounds %i down to %s", (total, milestone) => {
    expect(getMilestone(total)).toBe(milestone)
  })
})
