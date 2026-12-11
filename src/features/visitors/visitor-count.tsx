"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"
import { Glass } from "@/components/glass/glass"

import type { Visitors } from "./store"

const KEY = "visitor"
const LAST_KEY = "visitors:last"
const HEARTBEAT_MS = 45_000

/** Sized like a typical count, so the pill barely moves when the real one lands. */
const PLACEHOLDER: Visitors = { here: 1, total: 100 }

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

/** The count from the last visit, shown at once while a fresh one loads. */
function readLast() {
  try {
    return localStorage.getItem(LAST_KEY)
  } catch {
    return null
  }
}

function parseLast(raw: string | null): Visitors | null {
  try {
    const value = JSON.parse(raw ?? "null") as Partial<Visitors> | null
    return typeof value?.here === "number" && typeof value?.total === "number"
      ? { here: value.here, total: value.total }
      : null
  } catch {
    return null
  }
}

const noSubscribe = () => () => {}

/**
 * How many people are here now, and have ever been. A skeleton holds its place
 * until the first count arrives, then cross-fades into it.
 */
export function VisitorCount({ className }: { className?: string }) {
  const [fresh, setFresh] = useState<Visitors | null>(null)
  const [off, setOff] = useState(false)
  // Read after hydration, so the server and first client render agree.
  const lastRaw = useSyncExternalStore(noSubscribe, readLast, () => null)
  const last = useMemo(() => parseLast(lastRaw), [lastRaw])
  const visitors = fresh ?? last

  useEffect(() => {
    const beat = async () => {
      if (document.visibilityState !== "visible") return
      const id = getId()
      if (!id) return setOff(true)
      try {
        const response = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        })
        if (response.status === 200) {
          const next = (await response.json()) as Visitors
          setFresh(next)
          try {
            localStorage.setItem(LAST_KEY, JSON.stringify(next))
          } catch {}
        } else {
          // No counter here: stop asking, and stop holding a place for it.
          clearInterval(timer)
          setOff(true)
        }
      } catch {}
    }

    const timer = setInterval(beat, HEARTBEAT_MS)
    // Straight away: it is one small request, and the skeleton is showing.
    void beat()
    document.addEventListener("visibilitychange", beat)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", beat)
    }
  }, [])

  if (off) return null

  const ready = visitors !== null
  const shown = visitors ?? PLACEHOLDER

  return (
    <Glass
      aria-busy={!ready}
      className={cn(
        "flex h-9 w-fit items-center rounded-full px-3 text-[13px] whitespace-nowrap text-(--glass-ink) tabular-nums",
        className
      )}
    >
      <div
        className={cn("t-skel flex items-center", ready && "is-revealed")}
        // Pulses for as long as it takes, not just once.
        style={{ "--pulse-count": "infinite" } as React.CSSProperties}
      >
        <div
          className={cn(
            "t-skel-skeleton flex items-center gap-2",
            !ready && "is-pulsing"
          )}
          aria-hidden
        >
          <span className="size-2 shrink-0 rounded-full bg-current/30" />
          <span className="h-2.5 flex-1 rounded-full bg-current/20" />
        </div>

        <div
          className="t-skel-content relative flex items-center gap-2"
          aria-hidden={!ready}
        >
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inset-0 rounded-full bg-green-600 motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-green-600" />
          </span>
          <p>
            {format(shown.here)} here<span className="max-sm:hidden"> now</span>
            <span className="max-[374px]:hidden">
              {" "}
              · {format(shown.total)}
              <span className="max-sm:sr-only">
                {shown.total === 1 ? " visitor" : " visitors"}
              </span>
            </span>
          </p>
        </div>
      </div>
      {!ready && <span className="sr-only">Loading visitor count</span>}
    </Glass>
  )
}
