import { GLYPHS } from "@/features/ascii/glyphs"

export const KIND = {
  leaf: 0,
  sunflower: 1,
  daisy: 2,
  tulip: 3,
  viola: 4,
} as const

const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uNight;
uniform float uShadow;
uniform vec3 uSun;
`

const OUTPUT = `
out vec4 outColor;

void finish(vec3 color, float alpha) {
  if (uShadow > 0.0) {
    alpha *= uShadow;
    color = vec3(0.03, 0.08, 0.28);
  } else {
    // Moonlight: dimmer and cooler.
    color = mix(color, color * vec3(0.5, 0.6, 0.85), uNight);
  }
  outColor = vec4(color * alpha, alpha);
}
`

/** A bent square: a leaf hanging from the origin, or a flower head around it. */
export const PART_VERTEX = `${COMMON}
in vec2 aPoint;

uniform vec2 uAt;       // px from the bottom left
uniform float uSize;    // px
uniform mat3 uRotation;
uniform float uOpen;    // 0 in bud, 1 in full bloom
uniform int uKind;

out vec2 vPoint;
out vec3 vAcross;
out vec3 vAlong;

vec3 surface(vec2 p) {
  float r2 = dot(p, p);
  vec3 s = vec3(p, 0.0);
  if (uKind == 0) {
    s.z = 0.5 * abs(p.x) - 0.35 * p.y * p.y;
  } else if (uKind == 3) {
    s.x *= mix(0.6, 1.0, uOpen);
  } else {
    // Petals closed into a cone, opening flat.
    s.xy *= mix(0.4, 1.0, uOpen);
    s.z = mix(1.1 * sqrt(r2 + 0.01), uKind == 1 ? 0.16 * r2 : -0.14 * r2, uOpen);
  }
  return uRotation * s;
}

void main() {
  vec3 s = surface(aPoint);
  vAcross = surface(aPoint + vec2(0.03, 0.0)) - s;
  vAlong = surface(aPoint + vec2(0.0, 0.03)) - s;
  vPoint = aPoint;
  vec2 world = uAt + s.xy * uSize * (1.0 + s.z * 0.2);
  gl_Position = vec4(world / uResolution * 2.0 - 1.0, 0.0, 1.0);
}
`

export const PART_FRAGMENT = `${COMMON}
in vec2 vPoint;
in vec3 vAcross;
in vec3 vAlong;

uniform int uKind;
uniform float uSeed;
${OUTPUT}

const float TAU = 6.2831853;

float hash(float n) { return fract(sin(n * 127.1 + uSeed * 31.7) * 43758.5453); }

vec3 across, along, normal;
float px;

// How brightly a surface, tilted from the part's own plane, is lit.
float lightOn(vec2 tilt) {
  vec3 n = normalize(normal + across * tilt.x + along * tilt.y);
  if (n.z < 0.0) n = -n;
  float d = dot(n, uSun);
  // Petals are thin, so light from behind shows through them.
  return 0.5 + 0.62 * max(d, 0.0) + 0.3 * max(-d, 0.0);
}

void over(inout vec4 base, vec3 color, float alpha) {
  base.rgb = mix(base.rgb, color, alpha);
  base.a = mix(base.a, 1.0, alpha);
}

// One ring of petals. Returns its distance inside the nearest edge.
float ring(inout vec4 base, vec2 p, float count, float turn, float inner, float outer, float width, float tip, vec3 dark, vec3 pale) {
  float r = length(p);
  float angle = atan(p.y, p.x) + turn;
  float k = floor(angle / TAU * count + 0.5);
  float a = angle - k * TAU / count;
  k = mod(k, count);
  float u = r * cos(a), v = r * sin(a);
  float reach = outer * (0.9 + 0.12 * hash(k));
  float t = clamp((u - inner) / (reach - inner), 0.0, 1.0);
  float w = width * pow(t + 0.02, 0.45) * pow(1.0 - t, tip) * 1.5;
  float edge = w - abs(v);
  if (u < inner || u > reach) edge = -1.0;

  float q = v / max(w, 0.01);
  vec2 sideways = vec2(-sin(angle - turn), cos(angle - turn));
  vec3 color = mix(dark, pale, smoothstep(0.0, 1.0, t));
  color *= 0.94 + 0.1 * hash(k + 9.0);
  color *= 1.0 - 0.14 * exp(-q * q * 18.0) - 0.06 * (sin(q * 12.0) * 0.5 + 0.5);
  color *= lightOn(sideways * q * 0.7);
  color += 0.1 * smoothstep(0.75, 1.0, abs(q));
  over(base, color, smoothstep(0.0, px, edge));
  return edge;
}

void disc(inout vec4 base, vec2 p, float size, float spirals, vec3 dark, vec3 pale) {
  float r = length(p) / size;
  float angle = atan(p.y, p.x);
  float l = log(r + 0.08) * 8.0;
  float seeds = sin(angle * spirals + l) * sin(angle * (spirals + 8.0) - l);
  // Contact shadow on the petals.
  base.rgb *= 1.0 - 0.45 * smoothstep(1.35, 1.0, r);
  vec3 color = mix(dark, pale, smoothstep(0.1, 1.0, seeds) * 0.75 + 0.35 * smoothstep(0.55, 0.95, r));
  color *= lightOn(p / size * 0.9) * (0.65 + 0.35 * smoothstep(0.0, 0.5, r));
  over(base, color, smoothstep(0.0, px / size, 1.0 - r));
}

void tulipPetal(inout vec4 base, vec2 p, float x, float lean, float width, float height, float shade) {
  p.x -= x + lean * (p.y + 0.8);
  float t = (p.y + 0.8) / height;
  if (t <= 0.0 || t >= 1.0) return;
  float w = width * pow(sin(3.14159 * pow(t, 0.62)), 0.7);
  float edge = w - abs(p.x);
  float q = p.x / max(w, 0.01);
  // Darken what this petal overlaps.
  base.rgb *= 1.0 - 0.35 * smoothstep(-0.12, 0.0, edge);
  vec3 color = mix(vec3(0.05, 0.12, 0.52), vec3(0.28, 0.45, 1.0), smoothstep(0.0, 0.85, t));
  color = mix(color, vec3(0.72, 0.83, 1.0), smoothstep(0.7, 1.0, t) * 0.6);
  color *= 1.0 - 0.1 * exp(-q * q * 20.0) - 0.05 * sin(q * 16.0);
  color *= lightOn(vec2(q * 1.1, 0.25)) * shade;
  color += vec3(0.2, 0.25, 0.3) * smoothstep(0.1, 0.0, edge);
  over(base, color, smoothstep(0.0, px, edge));
}

// Five broad, overlapping petals around a yellow eye.
void viola(inout vec4 base, vec2 p) {
  for (int i = 0; i < 5; i++) {
    float k = float(i);
    float angle = TAU * (k * 2.0 / 5.0) + 1.5708;
    vec2 out_ = vec2(cos(angle), sin(angle));
    vec2 q = vec2(dot(p, vec2(-out_.y, out_.x)), dot(p, out_));
    vec2 e = (q - vec2(0.0, 0.5)) / vec2(0.5, 0.47);
    float r = length(e) * (1.0 + 0.05 * sin(atan(e.y, e.x) * 5.0 + k * 2.0));
    base.rgb *= 1.0 - 0.3 * smoothstep(1.2, 1.0, r);
    vec3 color = mix(vec3(0.03, 0.12, 0.58), vec3(0.2, 0.5, 0.98), smoothstep(0.05, 0.85, q.y));
    color *= 1.0 - 0.25 * smoothstep(0.5, 1.0, sin(q.x / max(q.y, 0.1) * 14.0)) * smoothstep(0.8, 0.2, q.y);
    color *= lightOn(e * 0.5) * (0.92 + 0.14 * hash(k));
    over(base, color, smoothstep(0.0, px * 2.0, 1.0 - r));
  }
  float r = length(p) / 0.26;
  base.rgb *= 1.0 - 0.5 * smoothstep(1.5, 1.0, r);
  vec3 eye = mix(vec3(0.98, 0.8, 0.32), vec3(0.72, 0.52, 0.14), r * r);
  eye = mix(vec3(0.2, 0.13, 0.04), eye, smoothstep(0.12, 0.34, r));
  over(base, eye, smoothstep(0.0, px / 0.26, 1.0 - r));
}

void main() {
  vec2 p = vPoint;
  px = fwidth(length(p)) * 1.4 + 0.0001;
  across = normalize(vAcross);
  along = normalize(vAlong);
  normal = normalize(cross(across, along));
  vec4 c = vec4(0.0);

  if (uKind == 0) {
    float t = -p.y / 0.98;
    if (t <= 0.0 || t >= 1.0) discard;
    float w = 0.24 * pow(sin(3.14159 * pow(t, 0.75)), 0.8);
    float edge = w - abs(p.x);
    float q = p.x / max(w, 0.01);
    vec3 color = mix(vec3(0.02, 0.16, 0.3), vec3(0.1, 0.45, 0.6), t);
    color *= lightOn(vec2(q * 0.5, 0.0));
    color += vec3(0.16, 0.3, 0.34) * smoothstep(0.14, 0.0, abs(q)) * (1.0 - t);
    color *= 0.95 + 0.06 * sin((-p.y - abs(p.x)) * 60.0);
    over(c, color, smoothstep(0.0, px, edge));
  } else if (uKind == 1) {
    vec3 dark = vec3(0.08, 0.32, 0.95), pale = vec3(0.72, 0.9, 1.0);
    ring(c, p, 17.0, 0.18, 0.3, 1.0, 0.17, 0.6, dark * 0.75, pale * 0.8);
    c.rgb *= 0.86;
    ring(c, p, 15.0, 0.0, 0.3, 0.9, 0.18, 0.6, dark, pale);
    disc(c, p, 0.42, 13.0, vec3(0.01, 0.03, 0.14), vec3(0.16, 0.3, 0.72));
  } else if (uKind == 2) {
    vec3 dark = vec3(0.7, 0.8, 0.98), pale = vec3(1.0);
    ring(c, p, 13.0, 0.24, 0.16, 1.0, 0.15, 0.28, dark * 0.86, pale * 0.9);
    c.rgb *= 0.95;
    ring(c, p, 13.0, 0.0, 0.16, 0.94, 0.15, 0.28, dark, pale);
    disc(c, p, 0.28, 11.0, vec3(0.03, 0.16, 0.7), vec3(0.35, 0.62, 1.0));
  } else if (uKind == 4) {
    viola(c, p);
  } else {
    tulipPetal(c, p, -0.16, -0.06, 0.4, 1.66, 0.72);
    tulipPetal(c, p, 0.16, 0.06, 0.4, 1.66, 0.78);
    tulipPetal(c, p, -0.22, -0.1, 0.42, 1.5, 0.92);
    tulipPetal(c, p, 0.22, 0.1, 0.42, 1.5, 0.98);
    tulipPetal(c, p, 0.0, 0.0, 0.46, 1.42, 1.05);
  }

  if (c.a < 0.004) discard;
  finish(c.rgb, c.a);
}
`

export const STEM_VERTEX = `${COMMON}
in vec2 aPoint; // along the stem, and which side of it

uniform vec2 uFrom;
uniform vec2 uBend;
uniform vec2 uTip;
uniform float uWidth;

out vec2 vNormal;
out float vSide;

void main() {
  float t = aPoint.x;
  vec2 p = mix(mix(uFrom, uBend, t), mix(uBend, uTip, t), t);
  vec2 d = normalize(mix(uBend - uFrom, uTip - uBend, t) + 0.0001);
  vNormal = vec2(-d.y, d.x);
  vSide = aPoint.y;
  vec2 world = p + vNormal * vSide * uWidth * mix(1.0, 0.7, t);
  gl_Position = vec4(world / uResolution * 2.0 - 1.0, 0.0, 1.0);
}
`

export const STEM_FRAGMENT = `${COMMON}
in vec2 vNormal;
in float vSide;
${OUTPUT}
void main() {
  vec3 n = vec3(vNormal * vSide, sqrt(max(0.0, 1.0 - vSide * vSide)));
  float light = 0.35 + 0.75 * max(dot(n, uSun), 0.0);
  finish(vec3(0.1, 0.42, 0.58) * light, 1.0 - smoothstep(0.7, 1.0, abs(vSide)));
}
`

/** Must match `groundAt` in `plant-scene.ts`. */
const GROUND = `
float groundAt(float x) {
  return 78.0 + 5.0 * sin(x * 0.008) + 3.0 * sin(x * 0.021 + 1.0);
}
`

/**
 * A meadow seen at a low angle: rows of blades from the back to the front, each
 * row lower and richer than the one behind. Everything about a blade follows
 * from its index.
 */
export const GRASS_VERTEX = `${COMMON}
in vec2 aPoint; // along the blade, and which side of it

uniform float uTime;
uniform float uCount;
uniform float uLayer; // 0 behind the flowers, 1 in front
uniform vec3 uPointer; // px, and whether to follow it

out float vT;
out float vSide;
out float vNear;
out vec2 vTint;
out float vFade;
${GROUND}
float hash(float n) { return fract(sin(n * 78.233 + uLayer * 19.7) * 43758.5453); }

void main() {
  float id = float(gl_InstanceID);
  float x = hash(id) * (uResolution.x + 60.0) - 30.0;
  // 0 at the back, 1 where it starts to thin out, up to 1.7 at the very front.
  float row = id / uCount;
  float near = uLayer < 0.5 ? row * 0.45 : 0.45 + pow(row, 1.6) * 1.25;

  // Taller in drifts, and shorter as it thins out.
  float drift = 0.5 + 0.5 * sin(x * 0.017 + sin(x * 0.006) * 3.0);
  float tall = mix(15.0, 34.0, hash(id + 3.0)) + pow(hash(id + 4.0), 6.0) * 22.0;
  tall *= mix(0.72, 1.2, drift) * mix(1.0, 0.82, uLayer) * mix(1.0, 0.45, smoothstep(1.0, 1.7, near));

  vec2 base = vec2(x, groundAt(x) - near * 26.0);

  // Gusts roll across from the right, where the light comes from.
  float gust = sin(uTime * 0.9 + x * 0.008 + near) + 0.45 * sin(uTime * 2.1 + x * 0.03 + hash(id) * 6.0);
  float lean = (hash(id + 7.0) - 0.5) * 1.5 - 0.18 - gust * 0.13;

  // Parts around the cursor.
  vec2 from = base + vec2(0.0, tall * 0.5) - uPointer.xy;
  lean += sign(from.x) * exp(-dot(from, from) / 3000.0) * 1.2 * uPointer.z;

  float t = aPoint.x;
  // Stiff at the root, arching over at the tip.
  float bend = lean * t * t;
  float rise = t - 0.22 * lean * lean * t * t * t;
  float width = mix(0.8, 1.6, hash(id + 5.0)) * (1.0 - pow(t, 1.7)) + 0.12;
  vec2 world = base + vec2(bend * tall + aPoint.y * width, max(rise, 0.05 * t) * tall);

  vT = t;
  vSide = aPoint.y;
  vNear = near;
  vTint = vec2(hash(id + 13.0), drift);
  vFade = 1.0 - smoothstep(0.95, 1.7, near);
  gl_Position = vec4(world / uResolution * 2.0 - 1.0, 0.0, 1.0);
}
`

export const GRASS_FRAGMENT = `${COMMON}
in float vT;
in float vSide;
in float vNear;
in vec2 vTint;
in float vFade;
${OUTPUT}
void main() {
  // Pale with distance, deep and saturated up close.
  float depth = clamp(vNear, 0.0, 1.0);
  vec3 root = mix(vec3(0.14, 0.4, 0.62), vec3(0.02, 0.2, 0.36), depth);
  vec3 tip = mix(vec3(0.42, 0.7, 0.88), vec3(0.2, 0.62, 0.74), depth);
  tip = mix(tip, vec3(0.1, 0.42, 0.7), vTint.x * 0.7);

  vec3 color = mix(root, tip, pow(vT, 0.8));
  // Sun through the tips, in the drifts that catch it.
  float caught = smoothstep(0.62, 1.0, vTint.x) * vTint.y;
  color = mix(color, vec3(0.8, 0.95, 1.0), caught * vT * vT * 0.75);
  // A fold down the middle, its right half toward the light.
  color *= 0.88 + 0.2 * smoothstep(-0.6, 0.6, vSide);
  // Toward the front the roots dissolve, so the meadow has no hard lower edge.
  float soft = smoothstep(0.55, 1.1, vNear);
  color = mix(color, vec3(0.3, 0.6, 0.84), soft * 0.45);
  finish(color, vFade * mix(1.0, smoothstep(0.0, 0.6, vT), soft));
}
`

/** The earth under it, fading into the page. */
export const GROUND_VERTEX = `${COMMON}
in vec2 aPoint;
out vec2 vWorld;
void main() {
  vWorld = vec2(aPoint.x, mix(0.0, 92.0, aPoint.y * 0.5 + 0.5));
  vWorld.x = aPoint.x * uResolution.x;
  gl_Position = vec4(vWorld / uResolution * 2.0 - 1.0, 0.0, 1.0);
}
`

export const GROUND_FRAGMENT = `${COMMON}
in vec2 vWorld;
${OUTPUT}
${GROUND}
void main() {
  float top = groundAt(vWorld.x);
  float depth = (top - vWorld.y) / 26.0;
  float alpha = smoothstep(-0.12, 0.35, depth) * (1.0 - smoothstep(0.2, 2.4, depth));
  vec3 color = mix(vec3(0.12, 0.4, 0.64), vec3(0.22, 0.5, 0.8), smoothstep(0.0, 1.2, depth));
  finish(mix(color, vec3(0.05, 0.2, 0.4), uNight), alpha * 0.7);
}
`

export const ASCII_VERTEX = `${COMMON}
in vec2 aPoint;
void main() { gl_Position = vec4(aPoint.x * 2.0 - 1.0, aPoint.y, 0.0, 1.0); }
`

/** Redraws the meadow as type: a soft wash of color under a page of glyphs. */
export const ASCII_FRAGMENT = `${COMMON}
uniform sampler2D uScene;
uniform sampler2D uGlyphs;
uniform float uRatio;
uniform float uTime;
uniform float uCell;
uniform vec3 uPointer;
out vec4 outColor;

const float COUNT = ${GLYPHS.length}.0;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 p = gl_FragCoord.xy / uRatio;
  vec2 id = floor(p / uCell);
  vec2 f = fract(p / uCell);
  vec2 center = (id + 0.5) * uCell;
  float h = hash(id);

  // The cursor pushes the type aside, like a hand through the flowers.
  vec2 away = center - uPointer.xy;
  float near = exp(-dot(away, away) / 5000.0) * uPointer.z;
  vec2 shift = away / (length(away) + 1.0) * near * uCell * (1.0 + 2.5 * h);

  vec4 wash = textureLod(uScene, (p - shift * 0.5) / uResolution, 1.6);
  vec4 cell = textureLod(uScene, (center - shift) / uResolution, 2.4);
  vec3 color = cell.rgb / max(cell.a, 0.01);
  float lum = dot(color, vec3(0.3, 0.55, 0.15));

  float index;
  if (cell.a < 0.62) index = h < 0.12 ? 2.0 : mod(id.y, 2.0);
  else index = 3.0 + floor(clamp(lum * 1.25, 0.0, 0.99) * 6.0);
  // A few letters are always changing their mind; more under the cursor.
  float beat = hash(id + floor(uTime * 2.5 + h * 11.0) * 0.71);
  if (beat > 0.965 - near * 0.5) index = floor(hash(id + beat) * COUNT);

  float glyph = texture(uGlyphs, vec2((index + f.x) / COUNT, f.y)).a;
  float ink = glyph * smoothstep(0.12, 0.5, cell.a) * 0.95;
  vec3 inkColor = mix(vec3(0.97, 0.99, 1.0), vec3(0.06, 0.16, 0.5), smoothstep(0.72, 0.82, lum));

  vec3 light = mix(vec3(1.0), vec3(0.6, 0.7, 0.92), uNight);
  vec4 result = vec4(wash.rgb * light, wash.a) * 0.94;
  result = mix(result, vec4(inkColor * mix(1.0, 0.92, uNight), 1.0), ink);
  outColor = result;
}
`
