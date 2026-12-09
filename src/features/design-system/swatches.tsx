"use client"

import { copyText } from "@/utils/copy"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { PALETTES } from "@/features/appearance/config"
import { useAppearance } from "@/features/appearance/use-appearance"

const TOKENS = [
  { token: "--mat", use: "The sky" },
  { token: "--foreground", use: "Text" },
  { token: "--primary", use: "Buttons and links" },
  { token: "--primary-foreground", use: "On buttons" },
  { token: "--secondary", use: "Quiet fills" },
  { token: "--popover", use: "Solid panels" },
  { token: "--border", use: "Edges" },
  { token: "--muted", use: "Tags" },
]

const LEVELS = [0, 1, 2, 3, 4]

/** Press one to copy it. They follow the theme and the mode. */
export function Swatches() {
  const copy = async (token: string) => {
    const value = `var(${token})`
    if (await copyText(value)) {
      toast.add({ type: "success", title: "Copied", description: value })
    }
  }

  return (
    <div className="flex flex-col gap-(--u)">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOKENS.map(({ token, use }) => (
          <li key={token}>
            <button
              type="button"
              className="group w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => copy(token)}
            >
              <span
                className="block h-16 rounded-2xl inset-ring inset-ring-foreground/15 transition-transform duration-160 ease-out-strong group-hover:scale-102 group-active:scale-98"
                style={{ background: `var(${token})` }}
              />
              <span className="mt-1.5 block truncate font-mono text-xs/5 font-semibold">
                {token.slice(2)}
              </span>
              <span className="block text-sm/5">{use}</span>
            </button>
          </li>
        ))}
      </ul>

      <div>
        <h3 className="mb-2 text-sm/(--u) font-medium">
          Activity, low to high
        </h3>
        <div
          className="flex overflow-hidden rounded-2xl inset-ring inset-ring-foreground/15"
          aria-hidden
        >
          {LEVELS.map((level) => (
            <span
              key={level}
              className="h-12 flex-1"
              style={{ background: `var(--contribution-${level})` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** The same themes as the menu at the bottom, and wired to it. */
export function Themes() {
  const [palette, setPalette] = useAppearance("palette")

  return (
    <div className="flex flex-wrap gap-2">
      {PALETTES.map(({ id, title, swatch }) => (
        <Button
          key={id}
          variant="outline"
          aria-pressed={id === palette}
          onClick={() => setPalette(id)}
        >
          <span
            className="grid size-4 place-items-center rounded-full inset-ring inset-ring-black/15"
            style={{ background: swatch }}
          >
            {id === palette && <CheckIcon className="size-3 text-black" />}
          </span>
          {title}
        </Button>
      ))}
    </div>
  )
}
