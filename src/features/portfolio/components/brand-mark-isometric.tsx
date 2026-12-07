"use client"

import { useEffect, useId, useRef } from "react"
import type { Transition } from "motion/react"
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { metalClickSound } from "@/lib/soundcn/metal-click"
import { useSound } from "@/hooks/soundcn/use-sound"

/**
 * Pixel "SV" monogram extruded in isometric projection. The geometry is
 * computed from the grid below, so editing the letters redraws everything.
 */
const GLYPHS = [
  ["XXX", "X..", "XXX", "..X", "XXX"], // S
  ["X.X", "X.X", "X.X", "X.X", ".X."], // V
]

const UNIT = 52
const DEPTH = 32
const PRESSED_DEPTH = 16
const PADDING = 2

const transition: Transition = {
  type: "spring",
  mass: 0.5,
  damping: 18,
  stiffness: 200,
}

type Point = { x: number; y: number }
type Cell = { c: number; r: number }

const ISO_X = UNIT * Math.cos(Math.PI / 6)
const ISO_Y = UNIT * Math.sin(Math.PI / 6)

const CELLS: Cell[] = (() => {
  const cells: Cell[] = []
  let offset = 0
  for (const glyph of GLYPHS) {
    glyph.forEach((row, r) =>
      [...row].forEach((ch, c) => {
        if (ch === "X") cells.push({ c: offset + c, r })
      })
    )
    offset += glyph[0].length + 1
  }
  // Back to front: rows further down and columns further left sit in front.
  return cells.sort((a, b) => a.r - a.c - (b.r - b.c))
})()

const HAS = new Set(CELLS.map(({ c, r }) => `${c},${r}`))
const has = (c: number, r: number) => HAS.has(`${c},${r}`)

// Text runs up-right along columns; letters run down-right along rows.
const project = (c: number, r: number, lift: number): Point => ({
  x: (c + r) * ISO_X,
  y: (r - c) * ISO_Y - lift,
})

const RAW_POINTS = CELLS.flatMap(({ c, r }) =>
  [0, DEPTH].flatMap((lift) => [
    project(c, r, lift),
    project(c + 1, r, lift),
    project(c + 1, r + 1, lift),
    project(c, r + 1, lift),
  ])
)
const MIN_X = Math.min(...RAW_POINTS.map((p) => p.x)) - PADDING
const MIN_Y = Math.min(...RAW_POINTS.map((p) => p.y)) - PADDING
const WIDTH = Math.max(...RAW_POINTS.map((p) => p.x)) - MIN_X + PADDING
const HEIGHT = Math.max(...RAW_POINTS.map((p) => p.y)) - MIN_Y + PADDING

const pt = (c: number, r: number, lift: number) => {
  const p = project(c, r, lift)
  return `${(p.x - MIN_X).toFixed(2)} ${(p.y - MIN_Y).toFixed(2)}`
}

const poly = (points: string[]) => `M${points.join("L")}Z`

type CellShape = {
  key: string
  sides: { normal: string; pressed: string }[]
  top: { normal: string; pressed: string }
  edges: { normal: string; pressed: string }
}

function cellShape({ c, r }: Cell): CellShape {
  const build = (lift: number) => {
    const sides: string[] = []
    if (!has(c - 1, r)) {
      sides.push(
        poly([pt(c, r, lift), pt(c, r + 1, lift), pt(c, r + 1, 0), pt(c, r, 0)])
      )
    }
    if (!has(c, r + 1)) {
      sides.push(
        poly([
          pt(c, r + 1, lift),
          pt(c + 1, r + 1, lift),
          pt(c + 1, r + 1, 0),
          pt(c, r + 1, 0),
        ])
      )
    }

    const top = poly([
      pt(c, r, lift),
      pt(c + 1, r, lift),
      pt(c + 1, r + 1, lift),
      pt(c, r + 1, lift),
    ])

    // Outline only the top-face edges that border empty cells.
    let edges = ""
    if (!has(c, r - 1)) edges += `M${pt(c, r, lift)}L${pt(c + 1, r, lift)}`
    if (!has(c + 1, r))
      edges += `M${pt(c + 1, r, lift)}L${pt(c + 1, r + 1, lift)}`
    if (!has(c, r + 1))
      edges += `M${pt(c, r + 1, lift)}L${pt(c + 1, r + 1, lift)}`
    if (!has(c - 1, r)) edges += `M${pt(c, r, lift)}L${pt(c, r + 1, lift)}`

    return { sides, top, edges: edges || "M0 0" }
  }

  const normal = build(DEPTH)
  const pressed = build(PRESSED_DEPTH)

  return {
    key: `${c},${r}`,
    sides: normal.sides.map((d, i) => ({
      normal: d,
      pressed: pressed.sides[i],
    })),
    top: { normal: normal.top, pressed: pressed.top },
    edges: { normal: normal.edges, pressed: pressed.edges },
  }
}

const SHAPES = CELLS.map(cellShape)

// The 30° annotation sits on the highest top-face vertex.
const APEX = (() => {
  const tops = CELLS.flatMap(({ c, r }) => [
    project(c + 1, r, DEPTH),
    project(c, r, DEPTH),
  ])
  const p = tops.reduce((a, b) =>
    b.y < a.y || (b.y === a.y && b.x > a.x) ? b : a
  )
  return { x: p.x - MIN_X, y: p.y - MIN_Y }
})()
const ANGLE = Math.PI / 6
const ANGLE_RADIUS = 72
const ANGLE_START = { x: APEX.x + ANGLE_RADIUS, y: APEX.y }
const ANGLE_END = {
  x: APEX.x + ANGLE_RADIUS * Math.cos(ANGLE),
  y: APEX.y + ANGLE_RADIUS * Math.sin(ANGLE),
}
const ANGLE_LABEL = {
  x: APEX.x + (ANGLE_RADIUS + 18) * Math.cos(ANGLE / 2),
  y: APEX.y + (ANGLE_RADIUS + 18) * Math.sin(ANGLE / 2),
}
const ANGLE_ARROW = "M0 0 8-3v6Z"
const GUIDE = 2000

function Scene({ stroke, ids }: { stroke: string; ids: { pattern: string } }) {
  return (
    <>
      {SHAPES.map((shape) => (
        <g key={shape.key}>
          {shape.sides.map((side, i) => (
            <motion.path
              key={i}
              className="fill-background"
              stroke={stroke}
              strokeLinejoin="round"
              variants={{
                normal: { d: side.normal },
                pressed: { d: side.pressed },
              }}
              transition={transition}
            />
          ))}
          <motion.path
            className="fill-background"
            variants={{
              normal: { d: shape.top.normal },
              pressed: { d: shape.top.pressed },
            }}
            transition={transition}
          />
          <motion.path
            fill={`url(#${ids.pattern})`}
            variants={{
              normal: { d: shape.top.normal },
              pressed: { d: shape.top.pressed },
            }}
            transition={transition}
          />
          <motion.path
            stroke={stroke}
            strokeLinecap="round"
            variants={{
              normal: { d: shape.edges.normal },
              pressed: { d: shape.edges.pressed },
            }}
            transition={transition}
          />
        </g>
      ))}
    </>
  )
}

export function BrandMarkIsometric() {
  const id = useId()
  const ids = {
    pattern: `brand-face-pattern-${id}`,
    gradient: `brand-radial-gradient-${id}`,
    mask: `brand-mask-${id}`,
  }

  const ref = useRef<SVGSVGElement>(null)
  const [play] = useSound(metalClickSound)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "80px" })

  const mouseX = useMotionValue(0.5)
  const mouseY = useMotionValue(0.5)

  const cx = useSpring(useTransform(mouseX, [0, 1], [0, WIDTH]), {
    stiffness: 300,
    damping: 30,
    mass: 0.1,
  })
  const cy = useSpring(useTransform(mouseY, [0, 1], [0, HEIGHT]), {
    stiffness: 300,
    damping: 30,
    mass: 0.1,
  })

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return
    if (window.matchMedia("(hover: none)").matches) return

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth)
      mouseY.set(e.clientY / window.innerHeight)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [shouldReduceMotion, isInView, mouseX, mouseY])

  return (
    <motion.svg
      ref={ref}
      className="h-auto w-full touch-manipulation overflow-visible [--pattern:color-mix(in_oklab,var(--foreground)_12%,var(--background))] [--stroke:color-mix(in_oklab,var(--foreground)_16%,var(--background))]"
      viewBox={`0 0 ${WIDTH.toFixed(2)} ${HEIGHT.toFixed(2)}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      initial="normal"
      whileTap="pressed"
      onTap={() => play()}
    >
      <defs>
        <pattern
          id={ids.pattern}
          x="0"
          y="0"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-1 1l2 -2M0 10l10 -10M9 11l2 -2"
            stroke="var(--pattern)"
            strokeWidth="1"
          />
        </pattern>

        <motion.radialGradient
          id={ids.gradient}
          cx={cx}
          cy={cy}
          r="200"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </motion.radialGradient>

        <mask id={ids.mask} maskUnits="userSpaceOnUse">
          <rect
            x={-GUIDE}
            y={-GUIDE}
            width={GUIDE * 2 + WIDTH}
            height={GUIDE * 2 + HEIGHT}
            fill={`url(#${ids.gradient})`}
          />
        </mask>
      </defs>

      <g className="stroke-line" strokeWidth="1" strokeDasharray="4 2">
        <path
          d={`M${APEX.x - GUIDE * Math.cos(ANGLE)} ${APEX.y + GUIDE * Math.sin(ANGLE)}L${APEX.x + GUIDE * Math.cos(ANGLE)} ${APEX.y - GUIDE * Math.sin(ANGLE)}`}
        />
        <path
          d={`M${APEX.x - GUIDE * Math.cos(ANGLE)} ${APEX.y - GUIDE * Math.sin(ANGLE)}L${APEX.x + GUIDE * Math.cos(ANGLE)} ${APEX.y + GUIDE * Math.sin(ANGLE)}`}
        />
      </g>

      <Scene stroke="var(--stroke)" ids={ids} />

      {/* Same scene with a brighter stroke, revealed around the cursor. */}
      <g
        mask={`url(#${ids.mask})`}
        className="[--highlight:var(--color-zinc-700)] dark:[--highlight:#fff]"
      >
        <Scene stroke="var(--highlight)" ids={ids} />
      </g>

      <g
        className="pointer-events-none text-dimension max-sm:hidden"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      >
        <path d={`M${APEX.x} ${APEX.y}H${ANGLE_START.x + 12}`} />
        <path
          d={`M${ANGLE_START.x} ${ANGLE_START.y}A${ANGLE_RADIUS} ${ANGLE_RADIUS} 0 0 1 ${ANGLE_END.x} ${ANGLE_END.y}`}
        />
        <path
          className="fill-background"
          d={ANGLE_ARROW}
          transform={`translate(${ANGLE_START.x} ${ANGLE_START.y}) rotate(90)`}
        />
        <path
          className="fill-background"
          d={ANGLE_ARROW}
          transform={`translate(${ANGLE_END.x} ${ANGLE_END.y}) rotate(-60)`}
        />
        <text
          className="fill-dimension-foreground font-mono select-none"
          x={ANGLE_LABEL.x}
          y={ANGLE_LABEL.y}
          stroke="none"
          fontSize="12"
          textAnchor="middle"
          dominantBaseline="central"
        >
          30°
        </text>
      </g>
    </motion.svg>
  )
}
