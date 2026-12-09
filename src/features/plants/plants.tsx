"use client"

import type { Garden } from "@/lib/scene/types"
import { cn } from "@/lib/utils"
import { Scene } from "@/components/scene"

import type { Plant } from "./plant-scene"

type Spot = { column: number; height: number } | null

type PlantConfig = Plant & {
  /**
   * Both in cells, the column from the center of the page: on mobile, from sm,
   * and from xl, where there are margins to grow tall in.
   */
  spots: [Spot, Spot, Spot]
}

const at = (column: number, height: number): Spot => ({ column, height })

const PLANTS: PlantConfig[] = [
  { species: "viola", spots: [at(-2.8, 3.4), at(-6.6, 4), at(-11, 10.5)] },
  { species: "sunflower", spots: [null, at(-4.6, 2.9), at(-7.6, 4.8)] },
  { species: "daisy", spots: [at(-1, 2.2), at(-3, 2.4), at(-5.2, 3.4)] },
  { species: "daisy", spots: [null, at(3, 2.4), at(5.2, 3.2)] },
  { species: "tulip", spots: [at(1, 2.4), at(4.6, 2.9), at(7.6, 4.6)] },
  { species: "viola", spots: [at(2.9, 3), at(6.6, 3.8), at(11.2, 8)] },
]

/** Placed on the page's own columns. */
function garden(width: number): Garden {
  const size = window.innerWidth >= 1280 ? 2 : window.innerWidth >= 640 ? 1 : 0
  const cell = getCell()

  return {
    plants: PLANTS.map(({ species }) => ({ species })),
    placements: PLANTS.map(({ spots }) => {
      const spot = spots[size]
      return {
        // Off the canvas when there is no room for it.
        x: spot ? width / 2 + spot.column * cell : -2000,
        height: (spot?.height ?? 1) * cell,
      }
    }),
  }
}

/** `--cell`, in pixels. See `graph-paper.css`. */
function getCell() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  const { innerWidth } = window
  if (innerWidth >= 768) return 3 * rem
  return (innerWidth - rem) / (innerWidth >= 640 ? 16 : 8)
}

/** A meadow set in type, whose flowers face the cursor. */
export function Plants({ className }: { className?: string }) {
  return (
    <div
      data-slot="plants"
      className={cn(
        "pointer-events-none absolute inset-x-0 -bottom-12 -z-5 h-[calc(var(--cell)*5+6rem)] xl:h-[calc(var(--cell)*12+6rem)]",
        className
      )}
      aria-hidden
    >
      <Scene name="plants" garden={garden} className="absolute inset-0" />
    </div>
  )
}
