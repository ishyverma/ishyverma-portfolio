"use client"

import { useEffect, useRef, useState, type ComponentType } from "react"
import { PaletteIcon } from "lucide-react"

import { whenIdle } from "@/lib/when-idle"

import {
  AppearanceTrigger,
  STYLE_ICONS,
  type AppearanceMenuId,
} from "./appearance-trigger"
import { useAppearance } from "./use-appearance"

type Menus = ComponentType<{ opened?: AppearanceMenuId }>

let menusModule: Promise<Menus> | undefined
function loadMenus() {
  menusModule ??= import("./appearance-menus").then(
    (mod) => mod.AppearanceMenus
  )
  return menusModule
}

/**
 * The color theme and the rendering style of the whole site. The menus pull in
 * the animation library, so the dock paints with look-alike triggers and swaps
 * the real menus in once the page is idle, or as soon as someone reaches for it.
 */
export function AppearanceDock() {
  const [Menus, setMenus] = useState<{ Component: Menus } | null>(null)
  const [opened, setOpened] = useState<AppearanceMenuId>()
  const dock = useRef<HTMLDivElement>(null)
  const focused = useRef<string | null>(null)
  const [style] = useAppearance("style")
  const StyleIcon = STYLE_ICONS[style]

  const load = () => {
    void loadMenus().then((Component) => {
      const active = document.activeElement
      focused.current = dock.current?.contains(active)
        ? (active?.getAttribute("aria-label") ?? null)
        : null
      setMenus({ Component })
    })
  }

  useEffect(() => whenIdle(load), [])

  // Keep keyboard focus on the same trigger once the real one replaces it.
  useEffect(() => {
    if (!Menus || !focused.current) return
    document
      .querySelector<HTMLElement>(
        `[data-slot="appearance-dock"] [aria-label="${focused.current}"]`
      )
      ?.focus()
  }, [Menus])

  if (Menus) return <Menus.Component opened={opened} />

  const press = (menu: AppearanceMenuId) => () => {
    setOpened(menu)
    load()
  }

  return (
    <div
      ref={dock}
      className="flex gap-1"
      data-slot="appearance-dock"
      onPointerEnter={load}
      onFocus={load}
    >
      <AppearanceTrigger aria-label="Theme" onClick={press("theme")}>
        <span className="flex items-center gap-1.5 sm:px-2.5">
          <PaletteIcon className="size-4" />
          <span className="max-sm:hidden">Theme</span>
        </span>
      </AppearanceTrigger>
      <AppearanceTrigger aria-label="Style" onClick={press("style")}>
        <span className="flex items-center gap-1.5 sm:px-2.5">
          <StyleIcon className="size-4" />
          <span className="max-sm:hidden">Style</span>
        </span>
      </AppearanceTrigger>
    </div>
  )
}
