/**
 * The last round number passed: 100, 250, 500, 1,000, 2,500 and so on. Null
 * below 100, which isn't worth a mention.
 */
export function getMilestone(total: number): number | null {
  let milestone: number | null = null
  for (let power = 100; power <= total; power *= 10) {
    for (const step of [1, 2.5, 5]) {
      if (power * step <= total) milestone = power * step
    }
  }
  return milestone
}
