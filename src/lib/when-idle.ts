/**
 * Runs decorative work once the page has settled, so that it never competes with
 * first paint or hydration. Returns a function that cancels it.
 */
export function whenIdle(work: (isCancelled: () => boolean) => void) {
  let cancelled = false
  const run = () => {
    if (!cancelled) work(() => cancelled)
  }

  // Safari has no requestIdleCallback.
  const hasIdle = "requestIdleCallback" in window
  const id = hasIdle
    ? window.requestIdleCallback(run, { timeout: 800 })
    : setTimeout(run, 200)

  return () => {
    cancelled = true
    if (hasIdle) window.cancelIdleCallback(id as number)
    else clearTimeout(id)
  }
}
