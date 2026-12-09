import { useSyncExternalStore } from "react"

import { OPTIONS, type PaletteId, type StyleId } from "./config"

type Values = {
  palette: PaletteId
  style: StyleId
}

const DEFAULTS: Values = {
  palette: OPTIONS.palette[0].id,
  style: OPTIONS.style[0].id,
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributeFilter: Object.keys(OPTIONS).map((key) => `data-${key}`),
  })
  return () => observer.disconnect()
}

/** Lives on `<html>`, where the CSS and the pre-paint script find it. */
export function useAppearance<K extends keyof Values>(key: K) {
  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[key] ?? DEFAULTS[key],
    () => DEFAULTS[key]
  ) as Values[K]

  const set = (next: Values[K]) => {
    // Swapped in place. A view transition would snapshot the whole page first
    // (canvases, glass and all), freezing it for a beat before any fade begins;
    // the background eases over on its own instead (see `bg-mat`).
    if (next === DEFAULTS[key]) delete document.documentElement.dataset[key]
    else document.documentElement.dataset[key] = next
    try {
      localStorage.setItem(key, next)
    } catch {}
  }

  return [value, set] as const
}
