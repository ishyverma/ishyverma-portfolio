"use client"

import { useEffect, useId, useRef, useState } from "react"

import { InlineScript } from "@/components/inline-script"

export function CurrentLocalTime({ timeZone }: CurrentLocalTimeItemProps) {
  const uid = useId()
  const ids = {
    hour: `lt-hour-${uid}`,
    colon: `lt-colon-${uid}`,
    minute: `lt-minute-${uid}`,
    period: `lt-period-${uid}`,
    diff: `lt-diff-${uid}`,
  }

  const [time, setTime] = useState({ hour: "", minute: "", period: "" })
  const [diffText, setDiffText] = useState("")
  const colonRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>

    const updateTime = () => {
      const { time, diff } = computeClock(timeZone)
      setTime(time)
      setDiffText(diff)
      // Every tick, so a system clock change can't leave the blink off-beat.
      syncBlink(colonRef.current)

      // Aligned to the wall-clock minute so it lands when the minute
      // actually changes, not up to 59s later.
      timeout = setTimeout(updateTime, 60000 - (Date.now() % 60000))
    }

    updateTime()

    return () => clearTimeout(timeout)
  }, [timeZone])

  return (
    <span className="whitespace-nowrap">
      <span id={ids.hour} suppressHydrationWarning>
        {time.hour}
      </span>
      <span ref={colonRef} id={ids.colon} className="motion-safe:animate-blink">
        :
      </span>
      <span id={ids.minute} suppressHydrationWarning>
        {time.minute}
      </span>{" "}
      <span id={ids.period} suppressHydrationWarning>
        {time.period}
      </span>
      <span
        id={ids.diff}
        className="text-muted-foreground max-sm:hidden"
        aria-hidden
        suppressHydrationWarning
      >
        {diffText}
      </span>
      <InlineScript html={getInlineScript(timeZone, ids)} />
    </span>
  )
}

type CurrentLocalTimeItemProps = {
  timeZone: string
}

type ClockIds = {
  hour: string
  colon: string
  minute: string
  period: string
  diff: string
}

// The functions below are serialized via `.toString()` into the pre-hydration
// script, so they must stay self-contained: globals and arguments only, no
// module-scope references.

function computeClock(timeZone: string) {
  const now = new Date()

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ""
  const time = {
    hour: part("hour"),
    minute: part("minute"),
    period: part("dayPeriod"),
  }

  // tz offset = (tz wall-clock instant) − (UTC wall-clock instant), each read
  // back as a local Date. In minutes, positive = east of UTC.
  const viewerOffset = -now.getTimezoneOffset()
  const targetOffset =
    (new Date(now.toLocaleString("en-US", { timeZone })).getTime() -
      new Date(now.toLocaleString("en-US", { timeZone: "UTC" })).getTime()) /
    60000
  const hoursDiff = Math.abs(targetOffset - viewerOffset) / 60
  const diff =
    hoursDiff < 1
      ? " // same time"
      : ` // ${Math.floor(hoursDiff)}h ${targetOffset > viewerOffset ? "ahead" : "behind"}`

  return { time, diff }
}

// CSS starts the blink whenever the element is styled; pinning it to the wall
// clock shows the colon on even seconds like macOS, so it is visible as the
// minute ticks over. `document.timeline.currentTime` is the frame start and
// lags by the whole parse or hydration task, hence `performance.now()`.
function syncBlink(el: Element | null) {
  const startTime = performance.now() - (Date.now() % 2000)
  el?.getAnimations().forEach((animation) => {
    animation.startTime = startTime
  })
}

function runClockScript(
  timeZone: string,
  ids: ClockIds,
  compute: typeof computeClock,
  sync: typeof syncBlink
) {
  try {
    const { time, diff } = compute(timeZone)
    const setText = (id: string, text: string) => {
      const el = document.getElementById(id)
      if (el) el.textContent = text
    }

    setText(ids.hour, time.hour)
    setText(ids.minute, time.minute)
    setText(ids.period, time.period)
    setText(ids.diff, diff)
    sync(document.getElementById(ids.colon))
  } catch {}
}

// Blocking inline script that paints the viewer-local clock before hydration
// (Next.js "prevent flash before hydration"). Sharing `computeClock` with the
// effect guarantees the pre-hydration value matches what React renders.
function getInlineScript(timeZone: string, ids: ClockIds) {
  return `(${runClockScript.toString()})(${JSON.stringify(timeZone)},${JSON.stringify(ids)},${computeClock.toString()},${syncBlink.toString()})`
}
