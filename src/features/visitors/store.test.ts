import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

async function load() {
  vi.resetModules()
  return import("./store")
}

describe("recordVisit", () => {
  it("reads both counts from the database", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://redis.test")
    vi.stubEnv("KV_REST_API_TOKEN", "token")
    const fetch = vi.fn(async () =>
      Response.json([1, 0, 3, 1, 1204].map((result) => ({ result })))
    )
    vi.stubGlobal("fetch", fetch)

    const { recordVisit } = await load()
    expect(await recordVisit("a")).toEqual({ here: 3, total: 1204 })
    expect(fetch).toHaveBeenCalledOnce()
  })

  it("counts nothing in production without a database", async () => {
    vi.stubEnv("KV_REST_API_URL", "")
    vi.stubEnv("KV_REST_API_TOKEN", "")
    vi.stubEnv("NODE_ENV", "production")

    const { recordVisit } = await load()
    expect(await recordVisit("a")).toBeNull()
  })

  it("counts each person once while developing", async () => {
    vi.stubEnv("KV_REST_API_URL", "")
    vi.stubEnv("KV_REST_API_TOKEN", "")
    vi.stubEnv("NODE_ENV", "development")

    const { recordVisit } = await load()
    await recordVisit("a")
    await recordVisit("a")
    expect(await recordVisit("b")).toEqual({ here: 2, total: 2 })
  })
})
