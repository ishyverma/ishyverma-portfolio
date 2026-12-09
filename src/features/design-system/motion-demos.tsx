"use client"

import { useState } from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"

import { gather, resize, reveal, settle } from "@/components/glass/springs"

const SPRINGS: { name: string; use: string; transition: Transition }[] = [
  { name: "reveal", use: "Opening and growing", transition: reveal },
  { name: "gather", use: "Closing, a little quicker", transition: gather },
  { name: "settle", use: "Letting go of a control", transition: settle },
  { name: "resize", use: "Changing size in place", transition: resize },
]

/** Press a row to send its dot across. */
export function MotionDemos() {
  return (
    <ul className="grid gap-x-(--u) gap-y-3 sm:grid-cols-2">
      {SPRINGS.map((spring) => (
        <li key={spring.name}>
          <SpringDemo {...spring} />
        </li>
      ))}
    </ul>
  )
}

function SpringDemo({ name, use, transition }: (typeof SPRINGS)[number]) {
  const [across, setAcross] = useState(false)
  const reducedMotion = useReducedMotion()

  return (
    <button
      type="button"
      className="glass-surface w-full cursor-pointer rounded-2xl p-4 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => setAcross(!across)}
    >
      <span className="flex justify-between gap-2">
        <span className="font-mono font-semibold">{name}</span>
        <span>{use}</span>
      </span>
      <span
        className={
          across
            ? "mt-3 flex justify-end rounded-full bg-muted p-1"
            : "mt-3 flex justify-start rounded-full bg-muted p-1"
        }
      >
        <motion.span
          layout
          className="size-6 rounded-full bg-primary"
          transition={reducedMotion ? { duration: 0 } : transition}
        />
      </span>
    </button>
  )
}
