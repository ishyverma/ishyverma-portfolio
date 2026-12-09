import { openScene } from "./scenes"
import type { Scene, SceneMessage, SceneReply } from "./types"

const scenes = new Map<number, Scene>()

self.addEventListener("message", ({ data }: MessageEvent<SceneMessage>) => {
  const scene = scenes.get(data.id)

  switch (data.type) {
    case "create":
      scenes.set(
        data.id,
        openScene(data.name, data.canvas, () => {
          const reply: SceneReply = { id: data.id, ready: true }
          self.postMessage(reply)
        })
      )
      break
    case "update":
      scene?.update(data.state)
      break
    case "point":
      scene?.point(data.pointer)
      break
    case "destroy":
      scene?.destroy()
      scenes.delete(data.id)
  }
})
