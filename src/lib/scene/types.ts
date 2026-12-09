import type { Placement, Plant } from "@/features/plants/plant-scene"

/** On screen, or handed over to a worker. */
export type SceneCanvas = HTMLCanvasElement | OffscreenCanvas

/** What a scene knows of the page, which it may not be able to see. */
export type SceneState = {
  /** In CSS pixels. */
  width: number
  height: number
  ratio: number
  /** 1 in dark mode. */
  night: 0 | 1
  /** Draw one frame, and no more. */
  still: boolean
  visible: boolean
  garden?: Garden
}

/** Which plants, and where, for the scenes that have any. */
export type Garden = { plants: Plant[]; placements: Placement[] }

/** In CSS pixels from the bottom left of the canvas. */
export type ScenePointer = { x: number; y: number; follow: 0 | 1 }

export type Scene = {
  update: (state: SceneState) => void
  point: (pointer: ScenePointer) => void
  destroy: () => void
}

export type CreateScene = (canvas: SceneCanvas) => Promise<Scene | null>

export type SceneName = "light" | "tiles" | "plants"

/** To the worker. */
export type SceneMessage = { id: number } & (
  | { type: "create"; name: SceneName; canvas: OffscreenCanvas }
  | { type: "update"; state: SceneState }
  | { type: "point"; pointer: ScenePointer }
  | { type: "destroy" }
)

/** From the worker, once there is something to see. */
export type SceneReply = { id: number; ready: true }
