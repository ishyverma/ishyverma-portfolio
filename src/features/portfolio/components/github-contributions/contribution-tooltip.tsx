"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

/** Half of the widest it gets, plus a margin from the edge of the screen. */
const HALF_WIDTH = 132

type Tip = { day: number; x: number; y: number }

/**
 * One tooltip for the whole calendar, placed by where the pointer is. It is
 * rendered into the body, since the calendar scrolls and would clip it.
 */
export function ContributionTooltip({
  start,
  offset,
  counts,
  weeks,
  top,
}: {
  start: string
  /** Weekday of the first day. */
  offset: number
  counts: number[]
  weeks: number
  /** Share of the height taken by the month names. */
  top: number
}) {
  const [tip, setTip] = useState<Tip | null>(null)
  const isOpen = tip !== null

  // It is fixed to the screen, so it can't follow the page.
  useEffect(() => {
    if (!isOpen) return
    const close = () => setTip(null)
    window.addEventListener("scroll", close, { passive: true, capture: true })
    return () => window.removeEventListener("scroll", close, { capture: true })
  }, [isOpen])

  return (
    <div
      className="absolute inset-x-0 bottom-0"
      style={{ top: `${top * 100}%` }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const cell = { width: rect.width / weeks, height: rect.height / 7 }
        const week = Math.floor((event.clientX - rect.left) / cell.width)
        const weekday = Math.min(
          6,
          Math.max(0, Math.floor((event.clientY - rect.top) / cell.height))
        )
        const day = week * 7 + weekday - offset
        if (!(day in counts)) {
          setTip(null)
        } else if (day !== tip?.day) {
          setTip({
            day,
            x: rect.left + (week + 0.5) * cell.width,
            y: rect.top + weekday * cell.height,
          })
        }
      }}
      onPointerLeave={() => setTip(null)}
      aria-hidden
    >
      {tip &&
        createPortal(
          <span
            className="pointer-events-none fixed z-50 w-max -translate-x-1/2 -translate-y-full rounded-lg bg-foreground px-3 py-1.5 text-sm text-background"
            style={{
              left: Math.max(
                HALF_WIDTH,
                Math.min(
                  document.documentElement.clientWidth - HALF_WIDTH,
                  tip.x
                )
              ),
              top: tip.y - 6,
            }}
          >
            {counts[tip.day]}{" "}
            {counts[tip.day] === 1 ? "contribution" : "contributions"} on{" "}
            {new Date(
              Date.parse(start) + tip.day * 86_400_000
            ).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            })}
          </span>,
          document.body
        )}
    </div>
  )
}
