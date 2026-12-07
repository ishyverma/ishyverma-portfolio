"use client"

import { useCallback, useEffect, useRef } from "react"

import type { SoundPlayback } from "@/lib/soundcn/sound-engine"
import { playSound } from "@/lib/soundcn/sound-engine"
import type { SoundAsset } from "@/lib/soundcn/sound-types"

/** Opens no audio context until the first play. */
export function useSound(
  sound: SoundAsset,
  { volume = 0.5, playbackRate = 1, interrupt = false } = {}
) {
  const playbackRef = useRef<SoundPlayback>(null)

  const stop = useCallback(() => playbackRef.current?.stop(), [])

  const play = useCallback(
    async (overrides?: { volume?: number; playbackRate?: number }) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      if (interrupt) stop()
      playbackRef.current = await playSound(sound.dataUri, {
        volume,
        playbackRate,
        ...overrides,
      })
    },
    [sound.dataUri, volume, playbackRate, interrupt, stop]
  )

  useEffect(() => stop, [stop])

  return [play, { stop }] as const
}
