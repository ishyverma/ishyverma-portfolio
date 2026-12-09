import { createSiteLight } from "@/components/site-light-scene"
import { createAsciiTiles } from "@/features/ascii/ascii-tiles-scene"
import { createPlantScene } from "@/features/plants/plant-scene"

import type {
  Scene,
  SceneCanvas,
  SceneName,
  ScenePointer,
  SceneState,
} from "./types"

const CREATE = {
  light: createSiteLight,
  tiles: createAsciiTiles,
  plants: createPlantScene,
}

/**
 * A scene that can be told things before it is ready, which takes a while: it
 * catches up with the latest of them.
 */
export function openScene(
  name: SceneName,
  canvas: SceneCanvas,
  onReady: () => void
): Scene {
  let scene: Scene | null = null
  let destroyed = false
  let state: SceneState | undefined
  let pointer: ScenePointer | undefined

  void CREATE[name](canvas).then((created) => {
    if (destroyed || !created) {
      created?.destroy()
      return
    }
    scene = created
    if (pointer) scene.point(pointer)
    if (state) scene.update(state)
    onReady()
  })

  return {
    update(next) {
      state = next
      scene?.update(next)
    },
    point(next) {
      pointer = next
      scene?.point(next)
    },
    destroy() {
      destroyed = true
      scene?.destroy()
    },
  }
}
