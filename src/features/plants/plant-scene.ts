import { createLoop } from "@/lib/scene/loop"
import type { CreateScene, Garden, SceneState } from "@/lib/scene/types"
import { linkProgram } from "@/lib/webgl"
import { createGlyphTexture } from "@/features/ascii/glyphs"

import {
  ASCII_FRAGMENT,
  ASCII_VERTEX,
  GRASS_FRAGMENT,
  GRASS_VERTEX,
  GROUND_FRAGMENT,
  GROUND_VERTEX,
  KIND,
  PART_FRAGMENT,
  PART_VERTEX,
  STEM_FRAGMENT,
  STEM_VERTEX,
} from "./plant-shaders"

export type Species = "sunflower" | "daisy" | "tulip" | "viola"

/** Where a plant stands, in px from the bottom left of the scene. */
export type Placement = { x: number; height: number }

export type Plant = { species: Species }

type Point = [number, number]
type Vector = [number, number, number]

type Shape = {
  /** Flowers, in plant heights from the base. */
  heads: { tip: Point; size: number }[]
  /** `at` is how far up the first stem; `angle` is from straight up. */
  leaves: { at: number; angle: number; size: number }[]
  /** How far the flower turns to face the sun, 0 to 1. */
  turns: number
}

const SHAPES: Record<Species, Shape> = {
  sunflower: {
    heads: [{ tip: [0.02, 0.78], size: 0.3 }],
    leaves: [
      { at: 0.28, angle: -1.05, size: 0.34 },
      { at: 0.42, angle: 1.0, size: 0.32 },
    ],
    turns: 1,
  },
  daisy: {
    heads: [
      { tip: [0.17, 0.42], size: 0.14 },
      { tip: [-0.06, 0.64], size: 0.18 },
    ],
    leaves: [
      { at: 0.04, angle: -0.95, size: 0.3 },
      { at: 0.04, angle: 1.1, size: 0.26 },
    ],
    turns: 0.4,
  },
  tulip: {
    heads: [{ tip: [0.03, 0.72], size: 0.18 }],
    leaves: [
      { at: 0.02, angle: -0.36, size: 0.56 },
      { at: 0.02, angle: 0.48, size: 0.48 },
    ],
    turns: 0,
  },
  viola: {
    heads: [{ tip: [0.04, 0.72], size: 0.25 }],
    leaves: [
      { at: 0.12, angle: -0.62, size: 0.36 },
      { at: 0.06, angle: 0.72, size: 0.4 },
    ],
    turns: 0.35,
  },
}

const PART_GRID = 10
const STEM_SEGMENTS = 14
const BLADE_SEGMENTS = 5
const DUSK_MS = 1200
/** Slightly under 30fps, so it lands on every second frame at 60Hz. */
const FRAME_MS = 30
/** Drawn at half size: it only feeds the type. */
const SCENE_SCALE = 0.5

/** From the upper right, like the light in the hero. */
const SUN = normalize([0.62, 0.42, 0.66])

type Program = {
  program: WebGLProgram
  uniform: (name: string) => WebGLUniformLocation | null
}

/** A meadow set in type, whose flowers face the cursor. */
export const createPlantScene: CreateScene = async (canvas) => {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  }) as WebGL2RenderingContext | null
  if (!gl) return null

  const part = await createProgram(gl, PART_VERTEX, PART_FRAGMENT)
  const stem = await createProgram(gl, STEM_VERTEX, STEM_FRAGMENT)
  const grass = await createProgram(gl, GRASS_VERTEX, GRASS_FRAGMENT)
  const ground = await createProgram(gl, GROUND_VERTEX, GROUND_FRAGMENT)
  const ascii = await createProgram(gl, ASCII_VERTEX, ASCII_FRAGMENT)
  if (!part || !stem || !grass || !ground || !ascii) return null

  const partMesh = createMesh(gl, part.program, gridPoints(), gridIndices())
  const stemMesh = createMesh(gl, stem.program, stemPoints())
  const bladeMesh = createMesh(gl, grass.program, bladePoints())
  const groundMesh = createMesh(gl, ground.program, stemPoints())
  const screenMesh = createMesh(gl, ascii.program, [0, -1, 0, 1, 1, -1, 1, 1])
  const glyphs = createGlyphTexture(gl)
  const scene = gl.createTexture()
  const framebuffer = gl.createFramebuffer()

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let state: SceneState | undefined
  let garden: Garden = { plants: [], placements: [] }
  let width = 1
  let height = 1
  let time = 10
  let ratio = 1
  let sceneWidth = 1
  let sceneHeight = 1
  let night = 0
  // The cursor is the sun while it is over the page.
  const pointer = { x: 0, y: 0, follow: 0 }
  const pointerTarget = { x: 0, y: 0, follow: 0 }

  function draw() {
    if (!gl || !part || !stem) return

    // The meadow, off screen, with the flowers growing up through the grass.
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.viewport(0, 0, sceneWidth, sceneHeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    drawGround()
    drawGrass(0)
    begin(stem, 0)
    begin(part, 0)
    garden.placements.forEach((placement, i) => {
      drawPlant(placement, garden.plants[i].species, i)
    })
    drawGrass(1)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, scene)
    gl.generateMipmap(gl.TEXTURE_2D)

    // Then set in type, on screen.
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    drawAscii()
  }

  function drawAscii() {
    if (!gl || !ascii) return
    begin(ascii, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, glyphs)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(ascii.uniform("uScene"), 0)
    gl.uniform1i(ascii.uniform("uGlyphs"), 1)
    gl.uniform1f(ascii.uniform("uRatio"), ratio)
    gl.uniform1f(ascii.uniform("uTime"), time)
    gl.uniform1f(ascii.uniform("uCell"), width < 1280 ? 7 : 10)
    gl.uniform3f(
      ascii.uniform("uPointer"),
      pointer.x,
      pointer.y,
      pointer.follow
    )
    gl.bindVertexArray(screenMesh.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  function drawGround() {
    if (!gl || !ground) return
    begin(ground, 0)
    gl.bindVertexArray(groundMesh.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEM_SEGMENTS + 1) * 2)
  }

  function drawGrass(layer: 0 | 1) {
    if (!gl || !grass) return
    const count = Math.round(width * (layer ? 1 : 1.1))
    begin(grass, 0)
    gl.uniform1f(grass.uniform("uTime"), time)
    gl.uniform1f(grass.uniform("uCount"), count)
    gl.uniform1f(grass.uniform("uLayer"), layer)
    gl.uniform3f(
      grass.uniform("uPointer"),
      pointer.x,
      pointer.y,
      pointer.follow
    )
    gl.bindVertexArray(bladeMesh.vao)
    gl.drawArraysInstanced(
      gl.TRIANGLE_STRIP,
      0,
      (BLADE_SEGMENTS + 1) * 2,
      count
    )
  }

  function drawPlant(
    { x, height: size }: Placement,
    species: Species,
    index: number
  ) {
    const shape = SHAPES[species]
    const flip = index % 2 ? -1 : 1
    const soil = groundAt(x) - 4
    const base: Point = [x, soil]

    const stems = shape.heads.map((head, i) => {
      const phase = index * 1.9 + i * 2.3
      const sway =
        Math.sin(time * 0.9 + phase) * 0.018 +
        Math.sin(time * 2.1 + phase) * 0.006
      const up = head.tip[1]
      const tip: Point = [
        base[0] + (head.tip[0] + sway) * flip * size,
        soil + up * size,
      ]
      const bend: Point = [
        base[0] + head.tip[0] * 0.1 * flip * size,
        soil + up * 0.62 * size,
      ]
      return { head, tip, bend, sway }
    })
    const main = stems[stems.length - 1]
    const firstStem: [Point, Point, Point] = [base, main.bend, main.tip]

    const leaves = shape.leaves.map((leaf, i) => ({
      ...leaf,
      origin: along(firstStem, leaf.at),
      sway: Math.sin(time * 0.8 + index + i * 2) * 0.05,
    }))

    for (const { tip, bend } of stems) {
      drawStem(base, bend, tip, size * 0.016)
    }
    leaves.forEach(({ origin, angle, size: length, sway }, i) => {
      const lean = angle * flip + sway
      drawPart(KIND.leaf, origin, length * size, 1, i, [
        Math.PI - lean,
        0.35 * Math.sign(lean),
        0.2,
      ])
    })

    stems.forEach(({ head, tip, sway }, i) => {
      const [sx, sy, sz] = sunFor(tip)
      const k = shape.turns
      drawPart(
        KIND[species],
        // A tulip stands on its stem; the others are centered on it.
        species === "tulip" ? [tip[0], tip[1] + head.size * size * 0.7] : tip,
        head.size * size,
        1,
        index + i * 5,
        [sway * 3 * flip, Math.atan2(sx, sz) * k, -Math.asin(sy) * k],
        [sx, sy, sz]
      )
    })
  }

  function drawStem(from: Point, bend: Point, tip: Point, thickness: number) {
    if (!gl || !stem) return

    gl.useProgram(stem.program)
    gl.uniform2fv(stem.uniform("uFrom"), from)
    gl.uniform2fv(stem.uniform("uBend"), bend)
    gl.uniform2fv(stem.uniform("uTip"), tip)
    gl.uniform1f(stem.uniform("uWidth"), Math.max(1.2, thickness))
    gl.bindVertexArray(stemMesh.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEM_SEGMENTS + 1) * 2)
  }

  function drawPart(
    kind: number,
    position: Point,
    size: number,
    open: number,
    seed: number,
    [roll, yaw, pitch]: Vector,
    sun: Vector = SUN
  ) {
    if (!gl || !part) return

    gl.useProgram(part.program)
    gl.uniform1i(part.uniform("uKind"), kind)
    gl.uniform2fv(part.uniform("uAt"), position)
    gl.uniform1f(part.uniform("uSize"), size)
    gl.uniform1f(part.uniform("uOpen"), open)
    gl.uniform1f(part.uniform("uSeed"), seed)
    gl.uniform3fv(part.uniform("uSun"), sun)
    gl.uniformMatrix3fv(
      part.uniform("uRotation"),
      false,
      rotation(roll, yaw, pitch)
    )
    gl.bindVertexArray(partMesh.vao)
    gl.drawElements(gl.TRIANGLES, partMesh.count, gl.UNSIGNED_SHORT, 0)
  }

  function begin({ program, uniform }: Program, shadow: number) {
    if (!gl) return

    gl.useProgram(program)
    gl.uniform2f(uniform("uResolution"), width, height)
    gl.uniform1f(uniform("uNight"), night)
    gl.uniform1f(uniform("uShadow"), shadow)
    gl.uniform3fv(uniform("uSun"), SUN)
  }

  function sunFor([x, y]: Point): Vector {
    const [tx, ty, tz] = normalize([pointer.x - x, pointer.y - y, 240])
    const k = pointer.follow
    const [sx, sy, sz] = [
      SUN[0] + (tx - SUN[0]) * k,
      SUN[1] + (ty - SUN[1]) * k,
      SUN[2] + (tz - SUN[2]) * k,
    ]
    // Never quite edge-on.
    return normalize([sx, sy, Math.max(sz, 0.5)])
  }

  const loop = createLoop(
    (elapsed) => {
      if (!state) return
      time += elapsed / 1000
      night = approach(night, state.night, elapsed / DUSK_MS)
      const ease = 1 - Math.exp(-elapsed / 220)
      pointer.x += (pointerTarget.x - pointer.x) * ease
      pointer.y += (pointerTarget.y - pointer.y) * ease
      pointer.follow += (pointerTarget.follow - pointer.follow) * ease
      draw()
    },
    () => FRAME_MS
  )

  function resize(next: SceneState) {
    if (!gl) return
    ratio = Math.min(next.ratio, 1.5)
    width = Math.max(1, next.width)
    height = Math.max(1, next.height)
    const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)]
    if (canvas.width === w && canvas.height === h && sceneWidth > 1) return
    canvas.width = w
    canvas.height = h
    sceneWidth = Math.max(1, Math.round(w * SCENE_SCALE))
    sceneHeight = Math.max(1, Math.round(h * SCENE_SCALE))
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, scene)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      sceneWidth,
      sceneHeight,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    )
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      scene,
      0
    )
  }

  return {
    update(next) {
      const first = !state
      state = next
      if (next.garden) garden = next.garden
      loop.stop()
      if (!next.visible) return

      resize(next)
      if (first || next.still) night = next.night
      draw()
      if (!next.still) loop.start()
    },
    point({ x, y, follow }) {
      if (follow) Object.assign(pointerTarget, { x, y })
      pointerTarget.follow = follow
    },
    destroy() {
      loop.stop()
      partMesh.destroy()
      stemMesh.destroy()
      bladeMesh.destroy()
      groundMesh.destroy()
      screenMesh.destroy()
      gl.deleteTexture(glyphs)
      gl.deleteTexture(scene)
      gl.deleteFramebuffer(framebuffer)
      for (const { program } of [part, stem, grass, ground, ascii]) {
        gl.deleteProgram(program)
      }
    },
  }
}

function normalize([x, y, z]: Vector): Vector {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

function approach(value: number, target: number, step: number) {
  return value + Math.max(-step, Math.min(step, target - value))
}

function along([from, bend, tip]: [Point, Point, Point], t: number): Point {
  const s = 1 - t
  return [
    s * s * from[0] + 2 * s * t * bend[0] + t * t * tip[0],
    s * s * from[1] + 2 * s * t * bend[1] + t * t * tip[1],
  ]
}

/** Rz · Ry · Rx, column-major. */
function rotation(roll: number, yaw: number, pitch: number) {
  const [sr, cr] = [Math.sin(roll), Math.cos(roll)]
  const [sy, cy] = [Math.sin(yaw), Math.cos(yaw)]
  const [sp, cp] = [Math.sin(pitch), Math.cos(pitch)]
  return [
    cr * cy,
    sr * cy,
    -sy,
    cr * sy * sp - sr * cp,
    sr * sy * sp + cr * cp,
    cy * sp,
    cr * sy * cp + sr * sp,
    sr * sy * cp - cr * sp,
    cy * cp,
  ]
}

/** A square from -1 to 1. */
function gridPoints() {
  const points: number[] = []
  for (let j = 0; j <= PART_GRID; j++) {
    for (let i = 0; i <= PART_GRID; i++) {
      points.push((i / PART_GRID) * 2 - 1, (j / PART_GRID) * 2 - 1)
    }
  }
  return points
}

function gridIndices() {
  const indices: number[] = []
  for (let j = 0; j < PART_GRID; j++) {
    for (let i = 0; i < PART_GRID; i++) {
      const a = j * (PART_GRID + 1) + i
      const b = a + PART_GRID + 1
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  return indices
}

/** Must match the shader's `groundAt`. */
function groundAt(x: number) {
  return 78 + 5 * Math.sin(x * 0.008) + 3 * Math.sin(x * 0.021 + 1)
}

function bladePoints() {
  const points: number[] = []
  for (let i = 0; i <= BLADE_SEGMENTS; i++) {
    points.push(i / BLADE_SEGMENTS, -1, i / BLADE_SEGMENTS, 1)
  }
  return points
}

function stemPoints() {
  const points: number[] = []
  for (let i = 0; i <= STEM_SEGMENTS; i++) {
    points.push(i / STEM_SEGMENTS, -1, i / STEM_SEGMENTS, 1)
  }
  return points
}

function createMesh(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  points: number[],
  indices: number[] = []
) {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)

  const vertices = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  const location = gl.getAttribLocation(program, "aPoint")
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0)

  const elements = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(indices),
    gl.STATIC_DRAW
  )
  gl.bindVertexArray(null)

  return {
    vao,
    count: indices.length,
    destroy() {
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(vertices)
      gl.deleteBuffer(elements)
    },
  }
}

async function createProgram(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string
): Promise<Program | null> {
  const program = await linkProgram(gl, vertex, fragment, "Meadow:")
  if (!program) return null

  const locations = new Map<string, WebGLUniformLocation | null>()
  return {
    program,
    uniform(name) {
      let location = locations.get(name)
      if (location === undefined) {
        location = gl.getUniformLocation(program, name)
        locations.set(name, location)
      }
      return location
    },
  }
}
