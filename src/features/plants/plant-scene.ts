import {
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

export type Species = "sunflower" | "daisy" | "tulip"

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
}

const PART_GRID = 10
const STEM_SEGMENTS = 14
const BLADE_SEGMENTS = 5
const DUSK_MS = 1200
/** Slightly under 30fps, so it lands on every second frame at 60Hz. */
const FRAME_MS = 30

/** From the upper right, like the light in the hero. */
const SUN = normalize([0.62, 0.42, 0.66])

type Program = {
  program: WebGLProgram
  uniform: (name: string) => WebGLUniformLocation | null
}

export function createPlantScene(
  canvas: HTMLCanvasElement,
  place: (width: number) => Placement[],
  plants: Plant[]
) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    depth: false,
    powerPreference: "low-power",
  })
  if (!gl) return null

  const part = createProgram(gl, PART_VERTEX, PART_FRAGMENT)
  const stem = createProgram(gl, STEM_VERTEX, STEM_FRAGMENT)
  const grass = createProgram(gl, GRASS_VERTEX, GRASS_FRAGMENT)
  const ground = createProgram(gl, GROUND_VERTEX, GROUND_FRAGMENT)
  if (!part || !stem || !grass || !ground) return null

  const partMesh = createMesh(gl, part.program, gridPoints(), gridIndices())
  const stemMesh = createMesh(gl, stem.program, stemPoints())
  const bladeMesh = createMesh(gl, grass.program, bladePoints())
  const groundMesh = createMesh(gl, ground.program, stemPoints())

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const root = document.documentElement
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const isNight = () => (root.classList.contains("dark") ? 1 : 0)

  let placements: Placement[] = []
  let width = 1
  let height = 1
  let time = 10
  let last = 0
  let frame = 0
  let visible = true
  let night: number = isNight()
  // The cursor is the sun while it is over the page.
  const pointer = { x: 0, y: 0, follow: 0 }
  const pointerTarget = { x: 0, y: 0, follow: 0 }

  function draw() {
    if (!gl || !part || !stem) return
    gl.clear(gl.COLOR_BUFFER_BIT)

    // All shadows first, so none lands on a neighbor. Overlaps don't add up.
    // Then the grass, with the flowers growing up through the middle of it.
    for (const shadow of [0.3, 0]) {
      gl.blendEquation(shadow ? gl.MAX : gl.FUNC_ADD)
      if (!shadow) {
        drawGround()
        drawGrass(0)
      }
      begin(stem, shadow)
      begin(part, shadow)
      placements.forEach((placement, i) => {
        drawPlant(placement, plants[i].species, i, shadow)
      })
    }
    drawGrass(1)
  }

  function drawGround() {
    if (!gl || !ground) return
    begin(ground, 0)
    gl.bindVertexArray(groundMesh.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEM_SEGMENTS + 1) * 2)
  }

  function drawGrass(layer: 0 | 1) {
    if (!gl || !grass) return
    const count = Math.round(width * (layer ? 1.5 : 1.7))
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
    index: number,
    shadow: number
  ) {
    const shape = SHAPES[species]
    const flip = index % 2 ? -1 : 1
    const soil = groundAt(x) - 4
    const base: Point = [shadow ? x - size * 0.05 : x, soil]
    const slant = shadow ? -size * 0.16 : 0

    const stems = shape.heads.map((head, i) => {
      const phase = index * 1.9 + i * 2.3
      const sway =
        Math.sin(time * 0.9 + phase) * 0.018 +
        Math.sin(time * 2.1 + phase) * 0.006
      const up = head.tip[1]
      const tip: Point = [
        base[0] + (head.tip[0] + sway) * flip * size + slant * up,
        soil + up * size,
      ]
      const bend: Point = [
        base[0] + head.tip[0] * 0.1 * flip * size + slant * up * 0.4,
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

  function advance(elapsed: number) {
    const instant = reducedMotion.matches

    if (instant) {
      night = isNight()
      return
    }
    time += elapsed / 1000
    night = approach(night, isNight(), elapsed / DUSK_MS)
    const ease = 1 - Math.exp(-elapsed / 220)
    pointer.x += (pointerTarget.x - pointer.x) * ease
    pointer.y += (pointerTarget.y - pointer.y) * ease
    pointer.follow += (pointerTarget.follow - pointer.follow) * ease
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = now - last
    if (elapsed < FRAME_MS) return
    last = now
    // Capped, so returning to the tab doesn't jump.
    advance(Math.min(elapsed, 250))
    draw()
  }

  function update() {
    cancelAnimationFrame(frame)
    if (!visible) return
    if (reducedMotion.matches) {
      advance(0)
      draw()
    } else {
      frame = requestAnimationFrame(tick)
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!visible || event.pointerType !== "mouse") return
    const rect = canvas.getBoundingClientRect()
    pointerTarget.x = event.clientX - rect.left
    pointerTarget.y = rect.bottom - event.clientY
    pointerTarget.follow = 1
  }

  function onPointerLeave() {
    pointerTarget.follow = 0
  }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 1.5)
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    placements = place(width)
    if (reducedMotion.matches) advance(0)
    draw()
  })
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  const mode = new MutationObserver(() => {
    if (reducedMotion.matches) update()
  })

  resize.observe(canvas)
  intersection.observe(canvas)
  mode.observe(root, { attributeFilter: ["class"] })
  window.addEventListener("pointermove", onPointerMove, { passive: true })
  root.addEventListener("pointerleave", onPointerLeave)
  reducedMotion.addEventListener("change", update)

  return {
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      mode.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      root.removeEventListener("pointerleave", onPointerLeave)
      reducedMotion.removeEventListener("change", update)
      partMesh.destroy()
      stemMesh.destroy()
      bladeMesh.destroy()
      groundMesh.destroy()
      gl.deleteProgram(part.program)
      gl.deleteProgram(stem.program)
      gl.deleteProgram(grass.program)
      gl.deleteProgram(ground.program)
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

function createProgram(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string
): Program | null {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Plant shader:", gl.getShaderInfoLog(shader))
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Plant shader:", gl.getProgramInfoLog(program))
    return null
  }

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
