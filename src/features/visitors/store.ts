import { z } from "zod"

/** Someone counts as here for this long after their last heartbeat. */
const HERE_MS = 100_000
const HERE_KEY = "visitors:here"
const ALL_KEY = "visitors:all"

export type Visitors = { here: number; total: number }

// Vercel names these after the integration's older brand; Upstash uses its own.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

const pipelineSchema = z.array(z.object({ result: z.unknown() }))

/**
 * Records a heartbeat, and counts. Who is here is a set sorted by time; who has
 * ever been is a HyperLogLog, which counts without keeping a list of people.
 * Null without a database.
 */
export async function recordVisit(id: string): Promise<Visitors | null> {
  if (!url || !token) {
    return process.env.NODE_ENV === "development" ? recordInMemory(id) : null
  }

  const now = Date.now()
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify([
      ["ZADD", HERE_KEY, now, id],
      ["ZREMRANGEBYSCORE", HERE_KEY, 0, now - HERE_MS],
      ["ZCARD", HERE_KEY],
      ["PFADD", ALL_KEY, id],
      ["PFCOUNT", ALL_KEY],
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  })
  if (!response.ok) throw new Error(`Visitors: ${response.status}`)

  const results = pipelineSchema.parse(await response.json())
  return { here: Number(results[2]?.result), total: Number(results[4]?.result) }
}

/** How many people have ever been, without counting anyone. */
export async function readTotal(): Promise<number> {
  if (!url || !token) return 0
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify([["PFCOUNT", ALL_KEY]]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  })
  if (!response.ok) throw new Error(`Visitors: ${response.status}`)
  return z
    .number()
    .parse(pipelineSchema.parse(await response.json())[0]?.result)
}

/** Stands in for the database while developing. Forgets on restart. */
const memory = new Map<string, number>()

function recordInMemory(id: string): Visitors {
  const now = Date.now()
  memory.set(id, now)
  return {
    here: [...memory.values()].filter((at) => now - at < HERE_MS).length,
    total: memory.size,
  }
}
