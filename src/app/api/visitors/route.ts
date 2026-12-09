import { z } from "zod"

import { recordVisit } from "@/features/visitors/store"

const bodySchema = z.object({ id: z.uuid() })

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null))
  if (!body.success) return new Response(null, { status: 400 })

  try {
    const visitors = await recordVisit(body.data.id)
    return visitors
      ? Response.json(visitors, { headers: { "Cache-Control": "no-store" } })
      : new Response(null, { status: 204 })
  } catch (error) {
    // A counter is never worth an error in the visitor's console.
    console.error(error)
    return new Response(null, { status: 204 })
  }
}
