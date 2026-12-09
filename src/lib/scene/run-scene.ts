import { whenActive } from "@/lib/when-active"

import type {
  Garden,
  Scene,
  SceneMessage,
  SceneName,
  SceneReply,
} from "./types"

let worker: Worker | undefined
let lastId = 0
const onReadyById = new Map<number, () => void>()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./scene.worker.ts", import.meta.url), {
      type: "module",
    })
    worker.addEventListener("message", ({ data }: MessageEvent<SceneReply>) => {
      onReadyById.get(data.id)?.()
    })
  }
  return worker
}

/** In a worker, so that however slow the graphics are, the page is not. */
function openInWorker(
  name: SceneName,
  canvas: HTMLCanvasElement,
  onReady: () => void
): Scene {
  const id = ++lastId
  const post = (message: SceneMessage, transfer: Transferable[] = []) =>
    getWorker().postMessage(message, transfer)

  onReadyById.set(id, onReady)
  const offscreen = canvas.transferControlToOffscreen()
  post({ id, type: "create", name, canvas: offscreen }, [offscreen])

  return {
    update: (state) => post({ id, type: "update", state }),
    point: (pointer) => post({ id, type: "point", pointer }),
    destroy() {
      onReadyById.delete(id)
      post({ id, type: "destroy" })
    },
  }
}

/** On the page, in browsers that can't hand a canvas over. */
function openHere(
  name: SceneName,
  canvas: HTMLCanvasElement,
  onReady: () => void
): Scene {
  let cancelled = false
  let scene: Scene | undefined
  const missed: Partial<{
    state: Parameters<Scene["update"]>[0]
    pointer: Parameters<Scene["point"]>[0]
  }> = {}

  void import("./scenes").then(({ openScene }) => {
    if (cancelled) return
    scene = openScene(name, canvas, onReady)
    if (missed.pointer) scene.point(missed.pointer)
    if (missed.state) scene.update(missed.state)
  })

  return {
    update(state) {
      missed.state = state
      scene?.update(state)
    },
    point(pointer) {
      missed.pointer = pointer
      scene?.point(pointer)
    },
    destroy() {
      cancelled = true
      scene?.destroy()
    },
  }
}

/**
 * Draws a scene in `host`, telling it about the page: its size, the mode, the
 * cursor and whether anyone can see it. Returns a function that stops it.
 */
export function runScene(
  name: SceneName,
  host: HTMLElement,
  {
    garden,
    onReady,
  }: { garden?: (width: number) => Garden; onReady: () => void }
) {
  // A canvas can only be handed over once, so each run brings its own.
  const canvas = document.createElement("canvas")
  canvas.className = "block size-full"
  host.append(canvas)

  const open =
    typeof Worker !== "undefined" && "transferControlToOffscreen" in canvas
      ? openInWorker
      : openHere
  const scene = open(name, canvas, onReady)

  const root = document.documentElement
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  let active = false
  let visible = true
  let frame = 0

  const update = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    scene.update({
      width,
      height,
      ratio: window.devicePixelRatio,
      night: root.classList.contains("dark") ? 1 : 0,
      still: reducedMotion.matches || !active,
      visible: visible && width > 0 && height > 0,
      garden: garden?.(width),
    })
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!visible || event.pointerType !== "mouse") return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const { left, bottom } = canvas.getBoundingClientRect()
      scene.point({
        x: event.clientX - left,
        y: bottom - event.clientY,
        follow: 1,
      })
    })
  }
  const onPointerLeave = () => {
    cancelAnimationFrame(frame)
    scene.point({ x: 0, y: 0, follow: 0 })
  }

  const resize = new ResizeObserver(update)
  resize.observe(canvas)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  intersection.observe(canvas)
  const mode = new MutationObserver(update)
  mode.observe(root, { attributeFilter: ["class"] })
  const cancelActive = whenActive(() => {
    active = true
    update()
  })
  // On window: the canvas sits under the page.
  window.addEventListener("pointermove", onPointerMove, { passive: true })
  root.addEventListener("pointerleave", onPointerLeave)
  reducedMotion.addEventListener("change", update)

  return () => {
    cancelActive()
    cancelAnimationFrame(frame)
    resize.disconnect()
    intersection.disconnect()
    mode.disconnect()
    window.removeEventListener("pointermove", onPointerMove)
    root.removeEventListener("pointerleave", onPointerLeave)
    reducedMotion.removeEventListener("change", update)
    scene.destroy()
    canvas.remove()
  }
}
