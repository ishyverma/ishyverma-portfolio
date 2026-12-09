"use client"

import type { Garden } from "@/lib/scene/types"
import { Scene } from "@/components/scene"
import type { Species } from "@/features/plants/plant-scene"

const SPECIMENS: { species: Species; name: string; height: number }[] = [
  { species: "viola", name: "Viola", height: 210 },
  { species: "sunflower", name: "Sunflower", height: 200 },
  { species: "daisy", name: "Daisy", height: 190 },
  { species: "tulip", name: "Tulip", height: 190 },
]

function garden(width: number): Garden {
  return {
    plants: SPECIMENS.map(({ species }) => ({ species })),
    placements: SPECIMENS.map(({ height }, i) => ({
      x: ((i + 0.5) / SPECIMENS.length) * width,
      height: Math.min(height, width * 0.5),
    })),
  }
}

/** Every flower in the meadow, side by side and alive. */
export function FlowerSpecimens() {
  return (
    <figure>
      <div data-slot="plants">
        <Scene name="plants" garden={garden} className="h-72" />
      </div>
      <figcaption className="grid grid-cols-4 text-center text-sm/(--u)">
        {SPECIMENS.map(({ name }) => (
          <span key={name}>{name}</span>
        ))}
      </figcaption>
    </figure>
  )
}
