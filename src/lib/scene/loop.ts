/** Draws at most every `frameMs`, until told to stop. */
export function createLoop(
  frame: (elapsed: number) => void,
  frameMs: (now: number) => number
) {
  let request = 0
  let last = 0

  const tick = (now: number) => {
    request = requestAnimationFrame(tick)
    const elapsed = now - last
    if (elapsed < frameMs(now)) return
    last = now
    // Capped, so returning to the tab doesn't jump.
    frame(Math.min(elapsed, 100))
  }

  return {
    start() {
      cancelAnimationFrame(request)
      request = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(request)
    },
  }
}
