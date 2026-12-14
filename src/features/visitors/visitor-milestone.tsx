import { unstable_cache } from "next/cache"

import { getMilestone } from "./milestone"
import { readTotal } from "./store"

// It throws rather than return nothing, so that a failure isn't cached.
const getTotal = unstable_cache(readTotal, ["visitors-total"], {
  revalidate: 300,
})

/** A note of the last round number of visitors, from the real count. */
export async function VisitorMilestone() {
  const total = await getTotal().catch((error) => {
    console.error("The visitor total is unavailable", error)
    return 0
  })
  const milestone = getMilestone(total)
  if (!milestone) return null

  return (
    <p className="font-handwritten text-[calc(var(--cell)*0.55)]/none whitespace-nowrap">
      {milestone.toLocaleString("en")}+ visitors so far
    </p>
  )
}
