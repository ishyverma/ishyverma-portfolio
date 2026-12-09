import { createLoop } from "@/lib/scene/loop"
import type { CreateScene, SceneState } from "@/lib/scene/types"
import { linkProgram } from "@/lib/webgl"

import { createGlyphTexture, GLYPHS } from "./glyphs"

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

// Light only (premultiplied white), so the color theme stays in CSS.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uRatio;
uniform float uTime;
uniform float uNight;
uniform vec3 uPointer; // px from the bottom left, and whether to follow it
uniform sampler2D uGlyphs;
out vec4 outColor;

const float CELL = 14.0;
const float TILE = CELL * 7.0;
const float COUNT = ${GLYPHS.length}.0;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

void main() {
  vec2 p = gl_FragCoord.xy / uRatio;
  vec2 tile = floor(p / TILE);
  vec2 center = (tile + 0.5) * TILE;
  float h = hash(tile);

  // Each tile breathes on its own; the ones by the cursor wake up.
  float wave = noise(tile * 0.55 + vec2(uTime * 0.16, -uTime * 0.1));
  float energy = smoothstep(0.58, 0.9, wave + (h - 0.5) * 0.3);
  vec2 d = (center - uPointer.xy) / 170.0;
  energy = clamp(energy + exp(-dot(d, d)) * 0.85 * uPointer.z, 0.0, 1.0);

  // Soft glass: no edges, so the tiles never draw a grid.
  vec2 q = (p - center) / (TILE * 0.5);
  float inside = 1.0 - smoothstep(0.35, 1.0, length(max(abs(q) - 0.1, 0.0)) / 0.9);
  float sheen = 0.5 + 0.5 * dot(q, normalize(vec2(-0.6, 0.8)));
  float alpha = inside * energy * mix(0.04, 0.16, sheen);

  vec2 id = floor(p / CELL);
  vec2 f = fract(p / CELL);
  vec2 local = ((id + 0.5) * CELL - center) / (TILE * 0.5);
  float field = noise(id * 0.32 + vec2(h * 40.0, uTime * 0.45));
  float lit = smoothstep(0.3, 0.75, field) * energy * (1.0 - 0.75 * smoothstep(0.4, 1.1, length(local)));
  float step_ = floor(uTime * 1.6 + hash(id) * 9.0);
  float index = floor(mix(field * 0.7, 1.0, hash(id + step_ * 0.37) * 0.4) * COUNT);
  index = min(index, COUNT - 1.0);
  float glyph = texture(uGlyphs, vec2((index + f.x) / COUNT, f.y)).a;
  alpha += lit * (glyph * 0.75 + 0.07);

  alpha *= mix(1.0, 0.62, uNight);
  outColor = vec4(vec3(alpha) * mix(vec3(1.0), vec3(0.8, 0.9, 1.0), uNight), alpha);
}
`

const FRAME_MS = 40

/** Glassy tiles of glowing characters, waking up around the cursor. */
export const createAsciiTiles: CreateScene = async (canvas) => {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  }) as WebGL2RenderingContext | null
  if (!gl) return null

  const program = await linkProgram(gl, VERTEX, FRAGMENT, "ASCII tiles:")
  if (!program) return null

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  const position = gl.getAttribLocation(program, "position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(program)
  const glyphs = createGlyphTexture(gl)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const uResolution = uniform("uResolution")
  const uRatio = uniform("uRatio")
  const uTime = uniform("uTime")
  const uNight = uniform("uNight")
  const uPointer = uniform("uPointer")

  let state: SceneState | undefined
  let ratio = 1
  let time = 12
  const pointer = { x: 0, y: 0, follow: 0 }
  const target = { x: 0, y: 0, follow: 0 }

  const draw = () => {
    gl.uniform2f(uResolution, canvas.width, canvas.height)
    gl.uniform1f(uRatio, ratio)
    gl.uniform1f(uTime, time)
    gl.uniform1f(uNight, state?.night ?? 0)
    gl.uniform3f(uPointer, pointer.x, pointer.y, pointer.follow)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const loop = createLoop(
    (elapsed) => {
      time += elapsed / 1000
      const ease = 1 - Math.exp(-elapsed / 160)
      pointer.x += (target.x - pointer.x) * ease
      pointer.y += (target.y - pointer.y) * ease
      pointer.follow += (target.follow - pointer.follow) * ease
      draw()
    },
    () => FRAME_MS
  )

  return {
    update(next) {
      state = next
      loop.stop()
      if (!next.visible) return

      ratio = Math.min(next.ratio, 1.5)
      const width = Math.max(1, Math.round(next.width * ratio))
      const height = Math.max(1, Math.round(next.height * ratio))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      draw()
      if (!next.still) loop.start()
    },
    point({ x, y, follow }) {
      // It fades where it was, rather than sliding off into the corner.
      if (follow) Object.assign(target, { x, y })
      target.follow = follow
    },
    destroy() {
      loop.stop()
      gl.deleteTexture(glyphs)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
