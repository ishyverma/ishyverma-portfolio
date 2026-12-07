"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { whenIdle } from "@/lib/when-idle"

import type { createPlantScene, Plant } from "./plant-scene"

type PlantConfig = Plant & {
  /** Cells from the center of the page column: on mobile, and from sm. */
  column: [number | null, number]
}

const PLANTS: PlantConfig[] = [
  { species: "tulip", column: [-3, -7] },
  { species: "sunflower", column: [-1, -5] },
  { species: "daisy", column: [null, -3.5] },
  { species: "daisy", column: [1, 3.5] },
  { species: "sunflower", column: [3, 5] },
  { species: "tulip", column: [null, 7] },
]

/** In cells. */
const PLANT_HEIGHT = 2.5

/** A WebGL flower bed, on the grid. Sunflowers face the cursor. */
export function Plants({ className }: { className?: string }) {
  const cellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let scene: ReturnType<typeof createPlantScene> | undefined
    const cancel = whenIdle(async (isCancelled) => {
      const { createPlantScene } = await import("./plant-scene")
      if (isCancelled()) return
      scene = createPlantScene(
        canvas,
        (width) => {
          const cell = cellRef.current?.getBoundingClientRect().width ?? 48
          const size = window.innerWidth >= 640 ? 1 : 0

          return PLANTS.map(({ column }) => {
            const offset = column[size]
            return {
              // Off the canvas when there is no room for it.
              x: offset === null ? -1000 : width / 2 + offset * cell,
              height: PLANT_HEIGHT * cell,
            }
          })
        },
        PLANTS
      )
      setReady(true)
    })

    return () => {
      cancel()
      scene?.destroy()
    }
  }, [])

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 -bottom-12 h-[calc(var(--cell)*3+6rem)]",
        className
      )}
      aria-hidden
    >
      <div ref={cellRef} className="absolute w-(--cell)" />
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-700 ease-out-strong",
          !ready && "opacity-0"
        )}
      />
    </div>
  )
}
