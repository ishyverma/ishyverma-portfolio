"use client"

import { useEffect, useRef, useState } from "react"

import type { Garden, SceneName } from "@/lib/scene/types"
import { cn } from "@/lib/utils"
import { whenIdle } from "@/lib/when-idle"

/** A decorative WebGL scene, faded in once there is something to see. */
export function Scene({
  name,
  garden,
  className,
}: {
  name: SceneName
  /** Keep it stable: changing it starts the scene over. */
  garden?: (width: number) => Garden
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop: (() => void) | undefined
    const cancel = whenIdle(async (isCancelled) => {
      const { runScene } = await import("@/lib/scene/run-scene")
      if (isCancelled() || !ref.current) return
      stop = runScene(name, ref.current, {
        garden,
        onReady: () => setReady(true),
      })
    })

    return () => {
      cancel()
      stop?.()
      setReady(false)
    }
  }, [garden, name])

  return (
    <div
      ref={ref}
      className={cn(
        "pointer-events-none transition-opacity duration-700 ease-out-strong",
        !ready && "opacity-0",
        className
      )}
      aria-hidden
    />
  )
}
