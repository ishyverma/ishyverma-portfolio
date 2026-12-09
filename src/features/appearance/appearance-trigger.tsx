"use client"

import type { ComponentProps, ReactNode } from "react"
import { FrameIcon, SparklesIcon } from "lucide-react"

import { GlassButton } from "@/components/glass/glass-button"

import type { StyleId } from "./config"

export type AppearanceMenuId = "theme" | "style"

export const STYLE_ICONS = {
  default: SparklesIcon,
  wireframe: FrameIcon,
} satisfies Record<StyleId, unknown>

/**
 * Looks exactly like `GlassMenu.Trigger`, so the dock can paint before the
 * menus (and the animation library behind them) have loaded.
 */
export function AppearanceTrigger({
  children,
  ...props
}: Omit<ComponentProps<"button">, "className" | "children"> & {
  children: ReactNode
}) {
  return (
    <GlassButton
      magnetic
      aria-haspopup="menu"
      aria-expanded={false}
      className="h-9 min-w-9 px-0 font-[family-name:system-ui] font-normal subpixel-antialiased"
      {...props}
    >
      <span
        aria-hidden="true"
        className="invisible absolute grid h-9 w-max min-w-9 place-items-center whitespace-nowrap"
      >
        {children}
      </span>
      <span className="col-start-1 row-start-1 grid">
        <span className="col-start-1 row-start-1 grid place-items-center whitespace-nowrap">
          {children}
        </span>
      </span>
    </GlassButton>
  )
}
