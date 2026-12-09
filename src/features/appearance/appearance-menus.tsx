"use client"

import { CheckIcon, PaletteIcon } from "lucide-react"

import { GlassMenu } from "@/components/glass/glass-menu"

import { STYLE_ICONS, type AppearanceMenuId } from "./appearance-trigger"
import { PALETTES, STYLES, type PaletteId, type StyleId } from "./config"
import { useAppearance } from "./use-appearance"

/** The color theme and the rendering style of the whole site. */
export function AppearanceMenus({ opened }: { opened?: AppearanceMenuId }) {
  const [palette, setPalette] = useAppearance("palette")
  const [style, setStyle] = useAppearance("style")
  const StyleIcon = STYLE_ICONS[style]

  return (
    <div className="flex gap-1" data-slot="appearance-dock">
      <GlassMenu defaultOpen={opened === "theme"}>
        <GlassMenu.Trigger aria-label="Theme">
          <span className="flex items-center gap-1.5 sm:px-2.5">
            <PaletteIcon className="size-4" />
            <span className="max-sm:hidden">Theme</span>
          </span>
        </GlassMenu.Trigger>
        <GlassMenu.Popup side="top" align="center" aria-label="Theme">
          <GlassMenu.RadioGroup
            value={palette}
            onValueChange={(value: PaletteId) => setPalette(value)}
          >
            {PALETTES.map(({ id, title, swatch }) => (
              <GlassMenu.RadioItem key={id} value={id}>
                <span
                  className="size-4 rounded-full inset-ring inset-ring-black/15"
                  style={{ background: swatch }}
                />
                {title}
                {id === palette && <CheckIcon className="ml-auto size-4" />}
              </GlassMenu.RadioItem>
            ))}
          </GlassMenu.RadioGroup>
        </GlassMenu.Popup>
      </GlassMenu>

      <GlassMenu defaultOpen={opened === "style"}>
        <GlassMenu.Trigger aria-label="Style" value={style}>
          <span className="flex items-center gap-1.5 sm:px-2.5">
            <StyleIcon className="size-4" />
            <span className="max-sm:hidden">Style</span>
          </span>
        </GlassMenu.Trigger>
        <GlassMenu.Popup side="top" align="center" aria-label="Style">
          <GlassMenu.RadioGroup
            value={style}
            onValueChange={(value: StyleId) => setStyle(value)}
          >
            {STYLES.map(({ id, title }) => {
              const Icon = STYLE_ICONS[id]
              return (
                <GlassMenu.RadioItem key={id} value={id}>
                  <Icon className="size-4" />
                  {title}
                  {id === style && <CheckIcon className="ml-auto size-4" />}
                </GlassMenu.RadioItem>
              )
            })}
          </GlassMenu.RadioGroup>
        </GlassMenu.Popup>
      </GlassMenu>
    </div>
  )
}
