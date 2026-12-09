"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"
import { whenIdle } from "@/lib/when-idle"
import { Glass } from "@/components/glass/glass"

import type { Visitors } from "./store"

const KEY = "visitor"
const HEARTBEAT_MS = 45_000

const format = new Intl.NumberFormat("en").format

/** A random id, known only to this browser, so one person counts once. */
function getId() {
  try {
    let id = localStorage.getItem(KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(KEY, id)
    }
    return id
  } catch {
    return null
  }
}

/** How many people are here now, and have ever been. Hidden until it knows. */
export function VisitorCount({ className }: { className?: string }) {
  const [visitors, setVisitors] = useState<Visitors | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined

    const beat = async () => {
      if (document.visibilityState !== "visible") return
      const id = getId()
      if (!id) return
      try {
        const response = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        })
        if (response.status === 200)
          setVisitors((await response.json()) as Visitors)
        // No counter here: stop asking.
        else clearInterval(timer)
      } catch {}
    }

    const cancel = whenIdle(() => {
      void beat()
      timer = setInterval(beat, HEARTBEAT_MS)
    })
    document.addEventListener("visibilitychange", beat)
    return () => {
      cancel()
      clearInterval(timer)
      document.removeEventListener("visibilitychange", beat)
    }
  }, [])

  if (!visitors) return null

  return (
    <Glass
      className={cn(
        "flex h-9 w-fit items-center gap-2 rounded-full px-3 text-[13px] text-(--glass-ink) tabular-nums transition-opacity duration-500 starting:opacity-0",
        className
      )}
    >
      <span className="relative flex size-2" aria-hidden>
        <span className="absolute inset-0 rounded-full bg-green-600 motion-safe:animate-ping" />
        <span className="relative size-2 rounded-full bg-green-600" />
      </span>
      <p>
        {format(visitors.here)} here<span className="max-sm:hidden"> now</span>{" "}
        · {format(visitors.total)}{" "}
        {visitors.total === 1 ? "visitor" : "visitors"}
      </p>
    </Glass>
  )
}
