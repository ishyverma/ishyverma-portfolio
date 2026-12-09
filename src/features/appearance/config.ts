export const PALETTES = [
  { id: "sky", title: "Sky", swatch: "oklch(0.72 0.13 255)" },
  { id: "meadow", title: "Meadow", swatch: "oklch(0.74 0.13 150)" },
  { id: "peach", title: "Peach", swatch: "oklch(0.8 0.11 55)" },
  { id: "rose", title: "Rose", swatch: "oklch(0.78 0.11 5)" },
  { id: "paper", title: "Paper", swatch: "oklch(0.86 0 0)" },
] as const

export const STYLES = [
  { id: "default", title: "Finished" },
  { id: "wireframe", title: "Wireframe" },
] as const

export type PaletteId = (typeof PALETTES)[number]["id"]
export type StyleId = (typeof STYLES)[number]["id"]

/** Everything a visitor can change. The first of each is how the site comes. */
export const OPTIONS = {
  palette: PALETTES,
  style: STYLES,
} as const

const choices = Object.fromEntries(
  Object.entries(OPTIONS).map(([key, options]) => [
    key,
    options.slice(1).map(({ id }) => id),
  ])
)

/** Runs before first paint, so a saved look never flashes the default one. */
export const appearanceScript = `try {
  var choices = ${JSON.stringify(choices)};
  for (var key in choices) {
    var value = localStorage.getItem(key);
    if (choices[key].includes(value)) document.documentElement.dataset[key] = value;
  }
} catch (_) {}`
