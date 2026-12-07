"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { whenIdle } from "@/lib/when-idle"

/** Sun or moonlight falling through leaves, following the cursor. */
export function SiteLight() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop: (() => void) | undefined
    const cancel = whenIdle(async (isCancelled) => {
      const { startSiteLight } = await import("./site-light-scene")
      if (isCancelled() || !canvasRef.current) return
      stop = startSiteLight(canvasRef.current)
      setReady(true)
    })

    return () => {
      cancel()
      stop?.()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "pointer-events-none absolute inset-0 size-full transition-opacity duration-1000 ease-out-strong",
        !ready && "opacity-0"
      )}
      aria-hidden
    />
  )
}
