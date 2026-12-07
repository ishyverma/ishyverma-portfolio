const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

// Outputs only the light (premultiplied), so the mat color underneath stays in
// CSS and follows the color theme without touching WebGL.
const FRAGMENT = `
precision highp float;

uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform float uNight;
uniform vec2 uPointer; // 0 to 1 from the bottom left
uniform float uFollow; // 0: light from the right, 1: from the cursor

mat2 rotate(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

vec3 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}

// Soft ellipses: the gaps between leaves, thrown out of focus.
float gaps(vec2 p, float blur, float density) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float dark = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      vec3 h = hash(cell + o + 17.0);
      if (h.z > density) continue;
      vec2 sway = 0.07 * sin(uTime * (0.35 + h.x * 0.4) + h.yx * 6.28);
      vec2 d = rotate((h.x - 0.5) * 0.7) * (o + 0.2 + 0.6 * h.xy + sway - f);
      float r = mix(0.38, 0.72, fract(h.z * 7.3));
      dark *= 1.0 - smoothstep(r, r - blur, length(d));
    }
  }
  return 1.0 - dark;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = (gl_FragCoord.xy / uScale - vec2(uResolution.x / uScale, 0.0)) / 700.0;

  // Leaves slide against the cursor, as if the sun itself had moved.
  p += (uPointer - 0.5) * vec2(-0.22, -0.14) * uFollow;

  // The canopy drifts in the wind and shifts as day turns to night.
  p += 0.02 * sin(uTime * 0.4 + p.yx * 2.5) + vec2(0.35, 0.1) * uNight;
  vec2 q = rotate(0.72) * p;

  float large = gaps(q * vec2(2.3, 4.6), 0.34, 0.62);
  float small = gaps(q * vec2(5.0, 8.5) + 9.0, 0.42, 0.5);
  float light = 1.0 - (1.0 - large) * (1.0 - small * 0.5);

  float branch = abs(fract(q.y * 1.5 + 0.12 * sin(q.x * 2.2 + uTime * 0.15)) - 0.5);
  light *= mix(0.25, 1.0, smoothstep(0.0, 0.07, branch));

  // Everything comes in from the right.
  float reach = smoothstep(-0.35, 1.0, uv.x * 0.9 + (uv.y - 0.5) * 0.35);
  float glow = exp(-3.2 * distance(uv, vec2(1.04, 0.92)));
  // A warm pool around the cursor, with the leaves still showing in it.
  vec2 reachPx = (gl_FragCoord.xy - uPointer * uResolution) / uScale / 300.0;
  float pool = exp(-dot(reachPx, reachPx)) * uFollow;
  glow *= 1.0 - 0.8 * uFollow;

  float moonlight = 0.92 + 0.08 * sin(uTime * 0.6);

  float day = light * mix(0.3, 0.62, reach) * (1.0 - 0.4 * uFollow) + glow * 0.45
    + pool * (0.36 + 0.42 * light);
  float night = (light * mix(0.07, 0.34, reach) * (1.0 - 0.4 * uFollow) + glow * 0.3
    + pool * (0.2 + 0.26 * light)) * moonlight;
  float alpha = mix(day, night, uNight);

  // Dusk: the sun goes down before the moon comes up.
  alpha *= 1.0 - 0.9 * sin(3.14159 * uNight);

  vec3 sun = vec3(1.0, 0.985, 0.92);
  vec3 moon = vec3(0.74, 0.85, 1.0);
  vec3 color = mix(sun, moon, uNight);

  alpha += (hash(gl_FragCoord.xy).x - 0.5) / 128.0;
  alpha = clamp(alpha, 0.0, 0.85);
  gl_FragColor = vec4(color * alpha, alpha);
}
`

// The light is blurry, so low resolution is indistinguishable.
const RENDER_SCALE = 0.25
/** Slightly under 30fps, so it lands on every second frame at 60Hz. */
const FRAME_MS = 30
/** The wind alone is slow, so it needs fewer. */
const IDLE_FRAME_MS = 60
const DUSK_MS = 1200
/** Higher catches up with the cursor faster. */
const FOLLOW_SPEED = 7

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** Returns a function that stops it. */
export function startSiteLight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  })
  if (!gl) return

  const program = createProgram(gl)
  if (!program) return

  // One triangle that covers the viewport.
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
  const uResolution = gl.getUniformLocation(program, "uResolution")
  const uTime = gl.getUniformLocation(program, "uTime")
  const uNight = gl.getUniformLocation(program, "uNight")
  const uPointer = gl.getUniformLocation(program, "uPointer")
  const uFollow = gl.getUniformLocation(program, "uFollow")
  gl.uniform1f(gl.getUniformLocation(program, "uScale"), RENDER_SCALE)

  const root = document.documentElement
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const isNight = () => (root.classList.contains("dark") ? 1 : 0)

  let night: number = isNight()
  let time = 20
  let last = 0
  const pointer = { x: 1, y: 0.9, follow: 0 }
  const target = { x: 1, y: 0.9, follow: 0 }
  let frame = 0
  let moved = 0
  let visible = true

  const draw = () => {
    gl.uniform2f(uResolution, canvas.width, canvas.height)
    gl.uniform1f(uTime, time)
    gl.uniform1f(uNight, night)
    gl.uniform2f(uPointer, pointer.x, pointer.y)
    gl.uniform1f(uFollow, pointer.follow)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const delta = now - last
    if (delta < (now - moved < 2000 ? FRAME_MS : IDLE_FRAME_MS)) return
    last = now

    // Capped, so returning to the tab doesn't jump.
    const elapsed = Math.min(delta, 100)
    time += elapsed / 1000
    const step = elapsed / DUSK_MS
    night += Math.max(-step, Math.min(step, isNight() - night))

    const ease = 1 - Math.exp((-FOLLOW_SPEED * elapsed) / 1000)
    pointer.x += (target.x - pointer.x) * ease
    pointer.y += (target.y - pointer.y) * ease
    pointer.follow += (target.follow - pointer.follow) * ease
    draw()
  }

  const onPointerMove = (event: PointerEvent) => {
    // The canvas covers the screen.
    target.x = event.clientX / canvas.clientWidth
    target.y = 1 - event.clientY / canvas.clientHeight
    moved = performance.now()
    target.follow = 1
  }

  // Back to coming in from the right.
  const onPointerLeave = () => {
    target.x = 1
    target.y = 0.9
    target.follow = 0
  }

  const update = () => {
    cancelAnimationFrame(frame)
    if (!visible) return
    if (reducedMotion.matches) {
      night = isNight()
      draw()
    } else {
      frame = requestAnimationFrame(tick)
    }
  }

  const resize = new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * RENDER_SCALE))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * RENDER_SCALE))
    gl.viewport(0, 0, canvas.width, canvas.height)
    draw()
  })
  resize.observe(canvas)

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  intersection.observe(canvas)

  // The loop picks up mode changes itself; this covers reduced motion.
  const mode = new MutationObserver(() => {
    if (reducedMotion.matches) update()
  })
  mode.observe(root, { attributeFilter: ["class"] })
  // On window: the canvas sits under the page.
  window.addEventListener("pointermove", onPointerMove, { passive: true })
  root.addEventListener("pointerleave", onPointerLeave)
  reducedMotion.addEventListener("change", update)

  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    intersection.disconnect()
    mode.disconnect()
    window.removeEventListener("pointermove", onPointerMove)
    root.removeEventListener("pointerleave", onPointerLeave)
    reducedMotion.removeEventListener("change", update)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}
